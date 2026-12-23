import { lazy, Suspense } from "react";
import { Center, Loader } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext.tsx";
import { RedirectIfAuthed, RequireAuth } from "./auth/guards.tsx";
import { ApiError } from "./lib/api.ts";
import { AppLayout } from "./components/AppLayout.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { SignupPage } from "./pages/SignupPage.tsx";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage.tsx";
import { ResetPasswordPage } from "./pages/ResetPasswordPage.tsx";
import { RoomsPage } from "./pages/RoomsPage.tsx";
import { RoomPage } from "./pages/RoomPage.tsx";
import { SettingsPage } from "./pages/SettingsPage.tsx";
import { QuizPlayerPage } from "./features/quizzes/QuizPlayerPage.tsx";
import { InvitePage } from "./features/members/InvitePage.tsx";
import { RealtimeProvider } from "./realtime/RealtimeProvider.tsx";

// The viewer brings pdf.js and the Word renderer; load them only when a file is opened.
const FlashcardReviewPage = lazy(() => import("./features/flashcards/FlashcardReviewPage.tsx").then(module => ({ default: module.FlashcardReviewPage })));
const StudioItemPage = lazy(() => import("./features/studio/StudioItemPage.tsx").then(module => ({ default: module.StudioItemPage })));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage.tsx").then(module => ({ default: module.PrivacyPage })));
const TermsPage = lazy(() => import("./pages/TermsPage.tsx").then(module => ({ default: module.TermsPage })));
const MaterialViewerPage = lazy(() => import("./features/materials/viewer/MaterialViewerPage.tsx").then(module => ({ default: module.MaterialViewerPage })));

const BillingPage = lazy(() => import("./pages/BillingPage.tsx").then(m => ({ default: m.BillingPage })));
const SalesPage = lazy(() => import("./pages/SalesPage.tsx").then(m => ({ default: m.SalesPage })));
const PricingPage = lazy(() => import("./pages/PricingPage.tsx").then(m => ({ default: m.PricingPage })));

const pageLoader = (
  <Center py={96}>
    <Loader aria-label="Loading" />
  </Center>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retrying a 4xx (not found, forbidden, logged out) won't change the answer.
      retry: (failureCount, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<RedirectIfAuthed />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route
                element={
                  <RealtimeProvider>
                    <AppLayout />
                  </RealtimeProvider>
                }
              >
                <Route path="/" element={<RoomsPage />} />
                <Route path="/rooms/:roomId" element={<RoomPage />} />
                <Route path="/rooms/:roomId/quizzes/:quizId" element={<QuizPlayerPage />} />
                <Route
                  path="/rooms/:roomId/flashcards/review"
                  element={
                    <Suspense fallback={pageLoader}>
                      <FlashcardReviewPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/rooms/:roomId/studio/:itemId"
                  element={
                    <Suspense fallback={pageLoader}>
                      <StudioItemPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/rooms/:roomId/materials/:materialId"
                  element={
                    <Suspense fallback={pageLoader}>
                      <MaterialViewerPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/billing"
                  element={
                    <Suspense fallback={pageLoader}>
                      <BillingPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/sales"
                  element={
                    <Suspense fallback={pageLoader}>
                      <SalesPage />
                    </Suspense>
                  }
                />
                <Route path="/settings/*" element={<SettingsPage />} />
              </Route>
            </Route>
            {/* Public: work logged in or out (a reset link may be opened in a browser where someone is signed in). */}
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/pricing"
              element={
                <Suspense fallback={pageLoader}>
                  <PricingPage />
                </Suspense>
              }
            />
            <Route
              path="/privacy"
              element={
                <Suspense fallback={pageLoader}>
                  <PrivacyPage />
                </Suspense>
              }
            />
            <Route
              path="/terms"
              element={
                <Suspense fallback={pageLoader}>
                  <TermsPage />
                </Suspense>
              }
            />
            {/* Works logged in or out: shows the room, then log in / sign up / join. */}
            <Route path="/invite/:token" element={<InvitePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
