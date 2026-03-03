import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import SessionStoreProvider, { useSessionStore } from "@/context/zustand";
import { queryClient } from "@/lib/react-query";
// import { useLocation, useNavigate } from 'react-router';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionStoreProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 5000,
          removeDelay: 1000,
        }}
      />
      <QueryClientProvider client={queryClient}>
        <WrappedApiProvider>{children}</WrappedApiProvider>
      </QueryClientProvider>
    </SessionStoreProvider>
  );
}

function WrappedApiProvider({ children }: { children: React.ReactNode }) {
  const { token, setToken } = useSessionStore((store) => store);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    const sessionData = localStorage.getItem("session-store");

    if (!sessionData) return;

    const { state } = JSON.parse(sessionData);

    if (!state?.token) return;

    setToken(state.token);
  }, [token, setToken]);

  // const navigate = useNavigate();
  // const { pathname } = useLocation();

  // useEffect(() => {
  // 	const sessionData = localStorage.getItem('session-store');

  //   if(pathname === "/auth/login") return;

  // 	if (!sessionData) {
  // 		navigate('/auth/login');
  // 		toast.error('Autenticação necessária, faça login novamente.');
  // 		return;
  // 	}

  // 	const { state } = JSON.parse(sessionData);
  // 	const token = state.token;

  // 	if (!token) {
  // 		navigate('/auth/login');
  // 		toast.error('Autenticação necessária, faça login novamente.');
  //     return;
  // 	}

  // }, [pathname, navigate]);

  return <>{children}</>;
}
