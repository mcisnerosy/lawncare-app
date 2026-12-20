import { Link } from "react-router-dom";

// The logo and name, which always lead to the public home page.
export function Brand()
{
  return (
    <Link to="/" className="brand">
      <img src="/logo.png" alt="" />
      Cisneros Landscaping
    </Link>
  );
}
