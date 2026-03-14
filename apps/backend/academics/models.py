from django.db import models

from tenancy.models import TenantAwareModel


class Department(TenantAwareModel):
    name = models.CharField(max_length=160)
    code = models.CharField(max_length=20, blank=True)

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name


class Program(TenantAwareModel):
    name = models.CharField(max_length=160)
    code = models.CharField(max_length=30, blank=True)
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="programs")
    duration_years = models.PositiveSmallIntegerField(default=3)

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name


class Course(TenantAwareModel):
    code = models.CharField(max_length=30)
    title = models.CharField(max_length=200)
    credit_units = models.PositiveSmallIntegerField(default=3)
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="courses")
    program = models.ForeignKey(Program, on_delete=models.PROTECT, related_name="courses", null=True, blank=True)

    class Meta:
        unique_together = [("tenant", "code")]

    def __str__(self) -> str:
        return f"{self.code} - {self.title}"


class AcademicTerm(TenantAwareModel):
    name = models.CharField(max_length=120)
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=False)

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name
