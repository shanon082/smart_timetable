from django.conf import settings
from django.db import models

from academics.models import AcademicTerm, Course
from tenancy.models import TenantAwareModel


class Assessment(TenantAwareModel):
    name = models.CharField(max_length=160)
    course = models.ForeignKey(Course, on_delete=models.PROTECT, related_name="assessments")
    term = models.ForeignKey(AcademicTerm, on_delete=models.PROTECT, related_name="assessments")
    max_score = models.PositiveIntegerField(default=100)
    weight = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    due_date = models.DateField(null=True, blank=True)

    class Meta:
        unique_together = [("tenant", "course", "term", "name")]

    def __str__(self) -> str:
        return f"{self.course} - {self.name}"


class AssessmentScore(TenantAwareModel):
    assessment = models.ForeignKey(Assessment, on_delete=models.CASCADE, related_name="scores")
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="assessment_scores")
    score = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    graded_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("tenant", "assessment", "student")]

    def __str__(self) -> str:
        return f"{self.student} - {self.assessment}"
