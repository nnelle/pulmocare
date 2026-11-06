
import { NextRequest, NextResponse } from "next/server";

const ML_API_URL =
  process.env.ML_API_URL || "http://127.0.0.1:5000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const text = body?.text;

    // Basic input validation
    if (typeof text !== "string" || !text.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Symptom description is required.",
        },
        { status: 400 }
      );
    }

    // Send the patient's symptoms to the Python Flask API
    const response = await fetch(`${ML_API_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: text.trim(),
      }),
    });

    // Flask returned an error
    if (!response.ok) {
      let errorData: unknown = null;

      try {
        errorData = await response.json();
      } catch {
        // Flask may have returned a non-JSON error
      }

      return NextResponse.json(
        {
          success: false,
          error: "The prediction service returned an error.",
          details: errorData,
        },
        { status: response.status }
      );
    }

    // Get prediction result from Flask
    const result = await response.json();

    // Return the result to the Next.js client
    return NextResponse.json(result);
  } catch (error) {
    console.error("Prediction API error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Unable to connect to the prediction service. Please try again later.",
      },
      { status: 500 }
    );
  }
}

