from django.core.management.base import BaseCommand
from student_exam.models import Exam, Question, Choice


class Command(BaseCommand):
    help = "Seed a sample exam with questions and choices"

    def handle(self, *args, **options):
        exam, _ = Exam.objects.get_or_create(
            title="Sample General Knowledge Test",
            defaults={
                "description": "A demo exam with multiple choice questions.",
                "duration_minutes": 5,
                "is_active": True,
            },
        )

        if exam.questions.exists():
            self.stdout.write(self.style.WARNING("Exam already has questions; skipping creation."))
            return

        questions = [
            ("What is the capital of France?", [
                ("Paris", True),
                ("Berlin", False),
                ("Madrid", False),
                ("Rome", False),
            ]),
            ("2 + 2 equals?", [
                ("3", False),
                ("4", True),
                ("5", False),
                ("22", False),
            ]),
            ("Which planet is known as the Red Planet?", [
                ("Earth", False),
                ("Mars", True),
                ("Jupiter", False),
                ("Venus", False),
            ]),
        ]

        for idx, (q_text, choices) in enumerate(questions, start=1):
            q = Question.objects.create(exam=exam, text=q_text, order=idx, points=1)
            for c_text, is_correct in choices:
                Choice.objects.create(question=q, text=c_text, is_correct=is_correct)

        self.stdout.write(self.style.SUCCESS("Seeded sample exam with questions and choices."))


