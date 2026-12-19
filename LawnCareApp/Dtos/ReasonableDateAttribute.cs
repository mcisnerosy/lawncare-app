using System.ComponentModel.DataAnnotations;

namespace LawnCareApp.Dtos;

// Catches typos like the year 0206 before they reach the schedule.
public class ReasonableDateAttribute : ValidationAttribute
{
    public ReasonableDateAttribute() : base("The {0} field must be between the years 2000 and 2100.")
    {
    }

    public override bool IsValid(object? value)
    {
        return value is DateOnly { Year: >= 2000 and <= 2100 };
    }
}
