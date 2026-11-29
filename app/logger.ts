export const logger = {
  info(message: string): void {
    process.stderr.write(`INFO ${message}\n`);
  },
};
