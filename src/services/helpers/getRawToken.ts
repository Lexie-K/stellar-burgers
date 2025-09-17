export const getRawToken = (tokenWithPrefix: string): string => {
  if (tokenWithPrefix && tokenWithPrefix.startsWith('Bearer ')) {
    return tokenWithPrefix.split(' ')[1];
  }
  return tokenWithPrefix;
};
