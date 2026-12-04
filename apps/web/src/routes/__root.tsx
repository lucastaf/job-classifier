import Layout from "@/layout/layout";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import "../i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ConfirmDialogProvider } from "@/components/dialogs/confirm-action-modal";

export const Route = createRootRoute({
  component: () => (
    <>
      <TooltipProvider>
        <ConfirmDialogProvider>
          <Layout>
            <Outlet />
          </Layout>
        </ConfirmDialogProvider>
      </TooltipProvider>
    </>
  ),
});
