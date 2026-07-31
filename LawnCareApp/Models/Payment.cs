namespace LawnCareApp.Models;

public enum PaymentMethod
{
    Cash,
    Venmo,
    Check,
    Zelle,
    DirectDeposit
}

public class Payment
{
    public int Id { get; set; }
    public int JobId { get; set; }
    public Job? Job { get; set; }

    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public DateTime PaidOn { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}