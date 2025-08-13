"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path
from student_exam import views as exam_views
from student_exam import auth_views
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path("admin/", admin.site.urls),
    # Auth
    path("api/auth/signup/", auth_views.signup, name="signup"),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/exams/", exam_views.list_exams, name="list_exams"),
    path("api/exams/<int:exam_id>/", exam_views.get_exam_detail, name="get_exam_detail"),
    path("api/exams/<int:exam_id>/start/", exam_views.start_attempt, name="start_attempt"),
    path("api/attempts/<int:attempt_id>/answer/", exam_views.submit_answer, name="submit_answer"),
    path("api/attempts/<int:attempt_id>/finish/", exam_views.finish_attempt, name="finish_attempt"),
    path("api/attempts/<int:attempt_id>/result/", exam_views.get_attempt_result, name="attempt_result"),
]
