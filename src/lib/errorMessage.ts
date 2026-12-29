import { AxiosError } from 'axios';
import { ApiResponse } from '../types';

export const errorMessage = (error: unknown, fallback = 'Something went wrong. Try again.'): string => {
  const response = (error as AxiosError<ApiResponse>).response;
  if (!response) return 'Could not reach the server. Check your connection.';
  return response.data?.errors?.[0]?.message ?? response.data?.message ?? fallback;
};
