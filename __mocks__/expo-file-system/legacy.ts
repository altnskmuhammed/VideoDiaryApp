export const cacheDirectory = "file:///cache/";
export const documentDirectory = "file:///documents/";

export const copyAsync = jest.fn().mockResolvedValue(undefined);
export const deleteAsync = jest.fn().mockResolvedValue(undefined);
export const getInfoAsync = jest.fn().mockResolvedValue({ exists: true, size: 1024 });
export const readAsStringAsync = jest.fn().mockResolvedValue("");
export const writeAsStringAsync = jest.fn().mockResolvedValue(undefined);
