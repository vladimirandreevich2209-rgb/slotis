/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WaitlistUser {
  name: string;
  email: string;
  phone: string;
  country: string;
  referralCode: string;
  referralsCount: number;
  queuePosition: number;
  referredBy?: string;
  role?: string;
}

export interface InvestorRequest {
  name: string;
  company: string;
  email: string;
  type: 'pitch_deck' | 'meeting';
  message?: string;
}
