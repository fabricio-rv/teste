// import { IUserSession } from '@/types/session';
// import { createStore } from 'zustand';
// import { createJSONStorage, persist } from 'zustand/middleware';

// type Store = {
//   //Aplicativo------------------------------------
//   isLoading: boolean;
//   isFetching: boolean;
//   //Sessão------------------------------------
//   id?: number | string;
//   name?: string;
//   token?: string;
// };

// type Action = {
//   //Aplicativo------------------------------------
//   setIsLoading: (value: boolean) => void;
//   setIsFetching: (value: boolean) => void;
//   //Sessão------------------------------------
//   setToken: (value: string) => void;
//   setId: (value: number) => void;
//   setName: (value: string) => void;
//   setSession: (value: IUserSession) => void;
//   logout: () => void;
// };

// export type SessionStore = Store & Action;

// export const defaultInitState: Store = {
//   id: undefined,
//   name: '',
//   token: '',
//   isLoading: false,
//   isFetching: false,
// };

// export const createSessionStore = (initState: Store = defaultInitState) => {
//   return createStore<SessionStore>()(
//     persist(
//       (set) => ({
//         ...initState,
//         //Aplicativo------------------------------------
//         setIsLoading: (value) => set(() => ({ isLoading: value })),
//         setIsFetching: (value) => set(() => ({ isFetching: value })),

//         //Sessão------------------------------------
//         setId: (value) => set(() => ({ id: value })),
//         setToken: (value) => set(() => ({ token: value })),
//         setName: (value) => set(() => ({ name: value })),

import { createStore } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
//         setSession: (value) =>
//           set(() => ({
//             id: value.id,
//             name: value.nome,
//             token: value.token,
//           })),
//         logout: () =>
//           set(() => {
//             return {
//               id: undefined,
//               name: '',
//               token: '',
//             };
//           }),
//       }),
//       {
//         name: 'session-store',
//         storage: createJSONStorage(() => localStorage),
//       }
//     )
//   );
// };
// src/store/session.ts
import type { IUserSession } from "@/types/session";

type Store = {
  //Aplicativo------------------------------------
  isLoading: boolean;
  isFetching: boolean;
  //Sessão------------------------------------
  id?: number | string;
  name?: string;
  token?: string;
};

type Action = {
  //Aplicativo------------------------------------
  setIsLoading: (value: boolean) => void;
  setIsFetching: (value: boolean) => void;
  //Sessão------------------------------------
  setToken: (value: string) => void;
  setId: (value: number) => void;
  setName: (value: string) => void;
  setSession: (value: IUserSession) => void;
  logout: () => void;
};

export type SessionStore = Store & Action;

export const defaultInitState: Store = {
  id: undefined,
  name: "",
  token: "",
  isLoading: false,
  isFetching: false,
};

export const createSessionStore = (initState: Store = defaultInitState) => {
  return createStore<SessionStore>()(
    persist(
      (set) => ({
        ...initState,
        //Aplicativo------------------------------------
        setIsLoading: (value) => set(() => ({ isLoading: value })),
        setIsFetching: (value) => set(() => ({ isFetching: value })),

        //Sessão------------------------------------
        setId: (value) => set(() => ({ id: value })),
        setToken: (value) => set(() => ({ token: value })),
        setName: (value) => set(() => ({ name: value })),

        setSession: (value) =>
          set(() => ({
            id: value.id,
            name: value.nome,
            token: value.token,
          })),
        logout: () =>
          set(() => {
            return {
              id: undefined,
              name: "",
              token: "",
            };
          }),
      }),
      {
        name: "session-store",
        storage: createJSONStorage(() => localStorage),
      },
    ),
  );
};

// Crie a instância do store
export const sessionStore = createSessionStore();
