// ------------------------------------------------------------
// shared/types.ts
// Types used by BOTH the server and the browser code.
// Sharing them means the server and browser always agree on
// what the data looks like - TypeScript warns us if they don't.
// ------------------------------------------------------------

// The user info we send to the browser (never includes the password!)
export interface PublicUser {
  id: string;
  name: string;
  dept: string;
  email: string;
}

// What the browser sends to POST /api/signup
export interface SignupBody {
  name: string;
  dept: string;
  email: string;
  password: string;
}

// What the browser sends to POST /api/login
export interface LoginBody {
  email: string;
  password: string;
}

// What the browser sends to DELETE /api/account/:id
export interface DeleteAccountBody {
  password: string;
}

// What the browser sends to PUT /api/account/:id
export interface UpdateProfileBody {
  name: string;
  dept: string;
  email: string;
  password: string;
}

// Every reply from our API has a message, and sometimes a user
export interface ApiResponse {
  message: string;
  user?: PublicUser; // "?" means this field is optional
}
