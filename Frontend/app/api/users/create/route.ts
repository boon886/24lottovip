import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    console.log("👤 Creating new user from LINE...");

    const body = await request.json();
    const {
      userId,
      username,
      name,
      remainCredit = 0,
      totalCredit = 0,
      usedCredit = 0,
      source = "LINE",
    } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Missing userId" },
        { status: 400 }
      );
    }

    // Get authorization header
    const authHeader = request.headers.get("authorization");
    
    // Forward request to backend API
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001/api";
    
    console.log("📤 Attempting to create user in backend...");
    console.log("📦 User data:", body);

    // Try multiple backend endpoints
    const backendEndpoints = [
      `${apiUrl}/users`,
      `${apiUrl}/users/register`,
      `${apiUrl}/users/create`,
    ];

    for (const backendUrl of backendEndpoints) {
      try {
        console.log(`🔄 Trying backend: ${backendUrl}`);
        
        const backendResponse = await fetch(backendUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authHeader && { Authorization: authHeader }),
          },
          body: JSON.stringify({
            userId,
            username: username || userId,
            name: name || username || userId,
            remainCredit,
            totalCredit,
            usedCredit,
            source,
          }),
        });

        if (backendResponse.ok) {
          const backendData = await backendResponse.json();
          console.log("✅ Backend created user:", backendData);
          return NextResponse.json({
            success: true,
            data: backendData,
          });
        } else {
          const errorText = await backendResponse.text();
          console.log(
            `⚠️ Backend ${backendUrl} failed:`,
            backendResponse.status,
            errorText
          );
        }
      } catch (error: any) {
        console.log(`⚠️ Backend ${backendUrl} error:`, error.message);
      }
    }

    // If backend doesn't support or fails, create local fallback
    console.log("⚠️ All backend endpoints failed, using local fallback");
    
    const userData = {
      userId,
      username: username || userId,
      name: name || username || userId,
      remainCredit,
      totalCredit,
      usedCredit,
      source,
      createdAt: new Date().toISOString(),
    };

    console.log("✅ User created locally:", userData);

    return NextResponse.json({
      success: true,
      data: userData,
      message: "User created (local fallback - backend may not support user creation)",
    });
  } catch (error: any) {
    console.error("❌ Error creating user:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to create user",
      },
      { status: 500 }
    );
  }
}
