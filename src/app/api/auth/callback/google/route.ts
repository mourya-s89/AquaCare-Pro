import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { signToken } from '@/lib/jwt';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=no_code_provided`);
    }

    let email = '';
    let name = '';

    // Check for developer mock login bypass (only active in development)
    if (code === 'mock_code' && process.env.NODE_ENV !== 'production') {
      email = searchParams.get('email') || '';
      name = searchParams.get('name') || 'Mock User';
      
      if (!email) {
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=mock_email_missing`);
      }
    } else {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/google`;

      if (!clientId || !clientSecret) {
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=google_not_configured`);
      }

      // Exchange authorization code for tokens
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      if (!tokenResponse.ok) {
        const errText = await tokenResponse.text();
        console.error('Google token exchange failed:', errText);
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=token_exchange_failed`);
      }

      const { access_token } = await tokenResponse.json();

      // Fetch user profile info
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      if (!userResponse.ok) {
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=failed_fetching_user_info`);
      }

      const googleUser = await userResponse.json();
      email = googleUser.email;
      name = googleUser.name;
    }

    if (!email) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=email_not_provided`);
    }

    const emailNormalized = email.trim().toLowerCase();

    // Check if user already exists in DB
    let user = await prisma.user.findUnique({
      where: { email: emailNormalized },
    });

    if (!user) {
      // Auto-register any new Google accounts as CUSTOMER role
      user = await prisma.user.create({
        data: {
          name: name.trim() || emailNormalized.split('@')[0],
          email: emailNormalized,
          password: '', // Blank password since it is unused
          role: 'CUSTOMER',
        },
      });
    }

    // Sign Application JWT Token
    const token = signToken({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    // Determine redirect route based on role
    let redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`;
    if (user.role === 'ADMIN') {
      redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL}/admin/dashboard`;
    } else if (user.role === 'TECHNICIAN') {
      redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL}/technician`;
    }

    const response = NextResponse.redirect(redirectUrl);
    
    // Set token cookie
    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/login?error=internal_server_error`);
  }
}
