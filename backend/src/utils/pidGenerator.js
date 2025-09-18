import crypto from 'crypto';

export function generatePID() {
  const randomBytes = crypto.randomBytes(8).toString('hex').toUpperCase();
  return `BA-${randomBytes}`;
}

export function generatePIDs(quantity) {
  if (!quantity || quantity <= 0) {
    throw new Error('Quantity must be a positive number');
  }
  
  const pids = [];
  for (let i = 0; i < quantity; i++) {
    pids.push(generatePID());
  }
  return pids;
}