import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/feedback/Alert";
import { Modal } from "@/components/feedback/Modal";
import { FormField } from "@/components/forms/FormField";
import { TextInput } from "@/components/forms/TextInput";
import { Button } from "@/components/ui/Button";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/schemas/auth.schema";
import { requestPasswordResetMock } from "@/services/mockAuthService";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  defaultEmail?: string;
  onClose: () => void;
}

export function ForgotPasswordModal({
  isOpen,
  defaultEmail = "",
  onClose,
}: ForgotPasswordModalProps) {
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    values: { email: defaultEmail },
  });

  function handleClose() {
    setSubmittedMessage(null);
    reset({ email: defaultEmail });
    onClose();
  }

  async function onSubmit(values: ForgotPasswordFormValues) {
    setIsSubmitting(true);
    try {
      const response = await requestPasswordResetMock(values.email);
      setSubmittedMessage(response.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Reset admin password"
      description="Enter your administrator email address and we will send password reset instructions."
    >
      {submittedMessage ? (
        <div className="space-y-4">
          <Alert variant="success" title="Reset instructions sent">
            {submittedMessage}
          </Alert>
          <Button
            type="button"
            variant="primary"
            className="w-full"
            onClick={handleClose}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormField
            id="forgot-password-email"
            label="Admin email address"
            required
            error={errors.email?.message}
          >
            <TextInput
              id="forgot-password-email"
              type="email"
              autoComplete="email"
              placeholder="admin@zecser.com"
              hasError={Boolean(errors.email)}
              disabled={isSubmitting}
              leftIcon={<Mail className="h-4 w-4" />}
              {...register("email")}
            />
          </FormField>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              loadingText="Sending..."
            >
              Send reset link
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

