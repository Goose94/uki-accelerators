import { type Context, useContext } from "react";

export const useVerifyContext = <T>(
  contextComponent: Context<T>,
  message: string,
) => {
  const context = useContext(contextComponent);
  if (context === undefined || context === null) {
    throw new Error(message);
  }
  return context;
};
