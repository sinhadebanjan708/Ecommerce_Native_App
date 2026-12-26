import { http,axiosInstance } from "./http";

export async function requestEmailOtp(email) {
  // Change this path if your Spring Boot controller exposes a different endpoint.
  const response = await axiosInstance.post("/auth/login", { email });
  return response.data;
}

export async function checkExsistingUser(email) {
  // Change this path if your Spring Boot controller exposes a different endpoint.
  const { data } = await axiosInstance.post("/auth/check-existing-user", { email });
  return data;
}

export async function verifyEmailOtp(email, otp) {
  // Change this path and request property names to match your backend DTO.
  const { data } = await axiosInstance.post("/auth/login/verify-otp", { email, otp });
  return data;
}

export async function logoutUser(refreshToken) {
  // Change this path and request property names to match your backend DTO.
  const { data } = await axiosInstance.post("/auth/logout", { refreshToken });
  return data;
}

export async function addAddress(data) {
  const response = await axiosInstance.post("/auth/register/send-otp", data);
  return response.data;
}

export async function createRegisteredCustomer(data) {
  const response = await axiosInstance.post(
    "/auth/register/verify-otp-create-customer",
     data 
  );
  return response.data;
}

export const promiseAll = async (promise1, promise2) => {
  const results = await Promise.all([promise1, promise2]);
  return results;
};