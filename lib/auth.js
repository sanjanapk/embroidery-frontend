import apiClient from './apiClient';

/**
 * Calls the backend login endpoint.
 * Adjust the path/payload/response shape to match your Spring Boot
 * AuthController if it differs.
 *
 * Expected request:  POST /auth/login { username, password }
 * Expected response: { token: "<jwt>" }  (also accepts accessToken/jwt)
 */
export async function loginRequest(username, password) {
  //const iterations = Math.floor(Math.random() * 90) + 10;
  const iterations = 10;
  let value = `${username}:${password}`;

  for (let i = 0; i < iterations; i++) {
    value = btoa(value); // Base64 encode
  }
  value = btoa(value + iterations);

  console.log(`Encoded ${iterations} times`);
  console.log(value);
  const res = await apiClient.get('/user-session?session-req-key=' + value);
  console.log('value');
  console.log(res);
  const token = res.data?.token || res.data?.accessToken || res.data?.jwt;
  if (!token) {
    throw new Error('Login response did not include a token.');
  }
  return token;
}
