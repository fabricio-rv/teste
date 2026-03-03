// import { ResponseApi } from '@/types/api';
// import axios from 'axios';

// import { config } from '@/environment';

// interface IUseApiConfig extends AxiosRequestConfig {
//   method?: 'get' | 'post' | 'put' | 'patch' | 'delete';
//   version?: 'v1';
//   baseURL?: string;
// }

// import type { AxiosRequestConfig } from 'axios';
// import useSessionStore from '@/store/session';

// const API_URL_BASE = config.EXPO_PUBLIC_API_URL;
// async function useApi<ResponseSuccess = {}, ResponseError = {}>(data: IUseApiConfig) {

//   const { token, logout } = useSessionStore.getState();
//   console.log(`token: ${token}`);

//   const version = data.version ?? 'v1';
//   const instance = axios.create({
//     withCredentials: false,
//     baseURL: API_URL_BASE + `/${version}`,
//     timeout: 15000,
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//     ...data,
//   });

//   return (await instance(data)
//     .then((response) => ({ sucesso: true, ...response.data }))
//     .catch((error) => {
//       if (axios.isAxiosError(error)) {
//         // Mensagem legível para erro de rede

//         // console.log(error.toJSON());

//         console.error('Erro:', error.message);
//         if (error.response) {
//           if (error.response.status === 401) {
//             logout();
//           }

//           // Detalhes adicionais se disponíveis
//           console.error('Status:', error.response.status);
//           console.error('Dados:', error.response.data);
//         } else if (error.request) {
//           console.error('Nenhuma resposta recebida, verifique sua conexão ou o servidor.');
//         }
//       } else {
//         // Outros tipos de erro que não são do Axios
//         console.error('Erro inesperado:', error);
//       }

//       return { sucesso: false, ...error.response.data };
//     })) as ResponseApi<ResponseSuccess, ResponseError>;
// }

// function formatPublicUrl(url: string) {
//   return `${API_URL_BASE}/${url}`;
// }

// export { useApi, formatPublicUrl };
