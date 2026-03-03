// 'use client';
// /* eslint-disable react-hooks/exhaustive-deps */

// import { ResponseApi } from '@/types/api';
// import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
// import { createContext, useCallback, useContext, useMemo } from 'react';

// import { config } from '@/environment';

// interface ApiProviderProps {
//   children: React.ReactNode;
//   token?: string;
//   logout: () => void;
//   setIsFetching: (value: boolean) => void;
// }

// interface IUseApiConfig extends AxiosRequestConfig {
//   method?: 'get' | 'post' | 'put' | 'patch' | 'delete';
//   version?: string;
//   baseURL?: string;
// }

// interface ApiContextType {
//   apiClient: AxiosInstance;
//   useApi<ResponseSuccess = object, ResponseError = object>(
//     config: AxiosRequestConfig
//   ): Promise<ResponseApi<ResponseSuccess, ResponseError>>;
//   formatPublicUrl: (url: string) => string;
// }

// const API_URL_BASE = config.API_URL_BASE;
// const ApiContext = createContext<ApiContextType | null>(null);

// export default function ApiProvider({ token, logout, children, setIsFetching }: ApiProviderProps) {
//   // Instância global do Axios
//   const apiClient = useMemo(() => {
//     const client = axios.create({
//       timeout: config.API_TIMEOUT,
//       withCredentials: true,
//     });

//     client.interceptors.response.use(
//       (response) => response,
//       (error) => {
//         if (axios.isAxiosError(error) && error.response?.status === 401) {
//           logout(); // Força logout se não autorizado
//         }
//         return Promise.reject(error);
//       }
//     );

//     return client;
//   }, [token]);

//   const useApi = useCallback(
//     async <ResponseSuccess = object, ResponseError = object>(
//       config: IUseApiConfig
//     ): Promise<ResponseApi<ResponseSuccess, ResponseError>> => {
//       try {
//         const version = config.version ?? 'v1';

//         config.baseURL = `${API_URL_BASE}/${version}`;

//         setIsFetching(true);
//         const response = await apiClient(config);

//         return { sucesso: true, status: response.status, data: response.data };
//       } catch (error: any) {
//         if (axios.isAxiosError(error)) {
//           console.error('Erro:', error.message);

//           if (error.response) {
//             console.error('Status:', error.response.status);
//             console.error('Dados:', error.response.data);
//           } else if (error.request) {
//             console.error('Nenhuma resposta recebida, verifique sua conexão ou o servidor.');
//           }
//         } else {
//           console.error('Erro inesperado:', error);
//         }

//         return { sucesso: false, status: error.status, errorData: error.response?.data } as ResponseApi<
//           ResponseSuccess,
//           ResponseError
//         >;
//       } finally {
//         setIsFetching(false);
//       }
//     },
//     []
//   );

//   const formatPublicUrl = (url: string) => `${API_URL_BASE}/${url}`;

//   return <ApiContext.Provider value={{ apiClient, useApi, formatPublicUrl }}>{children}</ApiContext.Provider>;
// }

// export const useApiContext = (): ApiContextType => {
//   const context = useContext(ApiContext);
//   if (!context) {
//     throw new Error('useApiContext must be used within an ApiProvider');
//   }
//   return context;
// };
