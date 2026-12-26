using LawnCareApp.Services;
using Microsoft.AspNetCore.Mvc.Filters;

namespace LawnCareApp.Helpers;

// For controllers whose changes can open or fill a time on the booking calendar. Clears the
// remembered calendar after the change is saved, and before the answer is sent.
public class ClearsOpenSlotsAttribute : ActionFilterAttribute
{
    public override void OnActionExecuted(ActionExecutedContext context)
    {
        if (!HttpMethods.IsGet(context.HttpContext.Request.Method))
        {
            context.HttpContext.RequestServices.GetRequiredService<OpenSlotsCache>().Clear();
        }
    }
}
