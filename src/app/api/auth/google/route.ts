import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/google`;
  
  if (!clientId) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=google_not_configured`);
  }
  
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + 
    `client_id=${encodeURIComponent(clientId)}` + 
    `&redirect_uri=${encodeURIComponent(redirectUri)}` + 
    `&response_type=code` + 
    `&scope=${encodeURIComponent('openid email profile')}` + 
    `&access_type=offline` + 
    `&prompt=select_account`;

  return NextResponse.redirect(googleAuthUrl);
}
