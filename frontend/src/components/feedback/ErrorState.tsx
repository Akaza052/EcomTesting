import { CloudOff, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { routes } from "@/app/config/routes";
import { ApiError } from "@/services/api";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "./EmptyState";

/** Full-page error. A 401 sends people to sign in; anything else offers a retry. */
export const ErrorState = ({ error, onRetry, title = "We couldn't load this page" }: { error: unknown; onRetry?: () => void; title?: string }) => {
  if (error instanceof ApiError && error.status === 401) {
    return (
      <EmptyState icon={LogIn} title="Sign in to continue" text="Your cart, wishlist and orders are saved to your account."
        action={<Button asChild><Link to={routes.login}>Sign in</Link></Button>} />
    );
  }
  return (
    <EmptyState icon={CloudOff} title={title} text={error instanceof Error ? error.message : "Please try again."}
      action={onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>} />
  );
};

