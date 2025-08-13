from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import serializers, status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Exam, Question, Choice, ExamAttempt, Answer


# Serializers
class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ["id", "text"]


class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True)

    class Meta:
        model = Question
        fields = ["id", "text", "order", "points", "choices"]


class ExamSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True)

    class Meta:
        model = Exam
        fields = ["id", "title", "description", "duration_minutes", "questions"]


class ExamSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Exam
        fields = ["id", "title", "description", "duration_minutes"]


@api_view(["GET"])
def list_exams(request):
    exams = Exam.objects.filter(is_active=True).order_by("id")
    return Response(ExamSummarySerializer(exams, many=True).data)


@api_view(["GET"])
def get_exam_detail(request, exam_id: int):
    exam = get_object_or_404(Exam, pk=exam_id, is_active=True)
    data = ExamSerializer(exam).data
    # Do not leak correct answers in the payload
    return Response(data)


class SubmitAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    choice_id = serializers.IntegerField()


class StartAttemptSerializer(serializers.Serializer):
    candidate_name = serializers.CharField(required=False, allow_blank=True)


@api_view(["POST"])
def start_attempt(request, exam_id: int):
    exam = get_object_or_404(Exam, pk=exam_id, is_active=True)
    serializer = StartAttemptSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    attempt = ExamAttempt.objects.create(
        exam=exam,
        candidate_name=(request.user.username if getattr(request, "user", None) and request.user.is_authenticated else serializer.validated_data.get("candidate_name", "")),
        total_points=sum(q.points for q in exam.questions.all()),
    )
    return Response({"attempt_id": attempt.id, "started_at": attempt.started_at}, status=status.HTTP_201_CREATED)


@api_view(["POST"])  # idempotent per question
def submit_answer(request, attempt_id: int):
    attempt = get_object_or_404(ExamAttempt, pk=attempt_id, is_completed=False)
    # Enforce time limit
    deadline = attempt.started_at + timezone.timedelta(minutes=attempt.exam.duration_minutes)
    if timezone.now() > deadline:
        attempt.is_completed = True
        attempt.save(update_fields=["is_completed"])
        return Response({"detail": "Time is over"}, status=status.HTTP_403_FORBIDDEN)
    serializer = SubmitAnswerSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    question = get_object_or_404(Question, pk=serializer.validated_data["question_id"], exam=attempt.exam)
    choice = get_object_or_404(Choice, pk=serializer.validated_data["choice_id"], question=question)
    is_correct = choice.is_correct
    Answer.objects.update_or_create(
        attempt=attempt, question=question, defaults={"choice": choice, "is_correct": is_correct}
    )
    return Response({"ok": True, "is_correct": is_correct})


@api_view(["POST"])
def finish_attempt(request, attempt_id: int):
    attempt = get_object_or_404(ExamAttempt, pk=attempt_id, is_completed=False)
    # Enforce time limit
    deadline = attempt.started_at + timezone.timedelta(minutes=attempt.exam.duration_minutes)
    if timezone.now() > deadline:
        attempt.is_completed = True
        attempt.save(update_fields=["is_completed"])
        return Response({"detail": "Time is over"}, status=status.HTTP_403_FORBIDDEN)
    with transaction.atomic():
        answers = attempt.answers.select_related("question").all()
        score = sum(ans.question.points for ans in answers if ans.is_correct)
        attempt.score = score
        attempt.is_completed = True
        attempt.save(update_fields=["score", "is_completed"])
    return Response({"attempt_id": attempt.id, "score": attempt.score, "total_points": attempt.total_points})


@api_view(["GET"])
def get_attempt_result(request, attempt_id: int):
    attempt = get_object_or_404(ExamAttempt, pk=attempt_id)
    return Response({
        "attempt_id": attempt.id,
        "exam_id": attempt.exam_id,
        "score": attempt.score,
        "total_points": attempt.total_points,
        "is_completed": attempt.is_completed,
    })
