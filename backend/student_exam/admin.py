from django.contrib import admin
from .models import Exam, Question, Choice, ExamAttempt, Answer


class ChoiceInline(admin.TabularInline):
    model = Choice
    extra = 2


class QuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "exam", "order", "points")
    list_filter = ("exam",)
    inlines = [ChoiceInline]


class ExamAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "duration_minutes", "is_active")
    list_filter = ("is_active",)


class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 0


class ExamAttemptAdmin(admin.ModelAdmin):
    list_display = ("id", "exam", "candidate_name", "started_at", "completed_at", "score", "total_points", "is_completed")
    list_filter = ("exam", "is_completed")
    inlines = [AnswerInline]


admin.site.register(Exam, ExamAdmin)
admin.site.register(Question, QuestionAdmin)
admin.site.register(ExamAttempt, ExamAttemptAdmin)
