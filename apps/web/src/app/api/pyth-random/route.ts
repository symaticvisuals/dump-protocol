/**
 * Pyth Network Random Number Generation API Route
 * Fetches BTC/USD price data from Pyth Network to use as entropy source
 */

import { NextRequest, NextResponse } from 'next/server';

// Pyth Network BTC/USD price feed ID (mainnet)
const BTC_USD_PRICE_FEED_ID = '0xe62df6c8b4c85fe1e1c5c99f55a1b8ab42c1dd3d74ac9c1c7d8dd6267a4b6c45';

// Pyth Network HTTP API endpoint (using different endpoint that's more reliable)
const PYTH_API_BASE_URL = 'https://hermes.pyth.network';

interface PythPriceData {
  id: string;
  price: {
    price: string;
    conf: string;
    expo: number;
    publish_time: number;
  };
  ema_price: {
    price: string;
    conf: string;
    expo: number;
    publish_time: number;
  };
}

interface ApiResponse {
  price: string;
  conf: string;
  expo: number;
  publishTime: number;
  source: 'pyth';
  timestamp: string;
}

export async function GET(): Promise<NextResponse> {
  try {
    console.log('Fetching randomness from Pyth Network...');

    // Fetch latest price data from Pyth Network
    const response = await fetch(
      `${PYTH_API_BASE_URL}/api/latest_price_feeds?ids[]=${BTC_USD_PRICE_FEED_ID}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        // Add timeout and cache control
        next: { revalidate: 30 } // Cache for 30 seconds
      }
    );

    if (!response.ok) {
      throw new Error(`Pyth API responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data || !Array.isArray(data) || data.length === 0) {
      throw new Error('Invalid response format from Pyth Network');
    }

    const priceData: PythPriceData = data[0];
    
    if (!priceData.price) {
      throw new Error('No price data available from Pyth Network');
    }

    // Extract price and metadata for entropy generation
    const apiResponse: ApiResponse = {
      price: priceData.price.price,
      conf: priceData.price.conf,
      expo: priceData.price.expo,
      publishTime: priceData.price.publish_time,
      source: 'pyth',
      timestamp: new Date().toISOString()
    };

    console.log(`✅ Pyth data fetched - Price: ${apiResponse.price}, Time: ${apiResponse.publishTime}`);

    return NextResponse.json(apiResponse, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=30', // Cache for 30 seconds
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Pyth Network API error:', error);

    // Return error response
    return NextResponse.json(
      {
        error: 'Failed to fetch randomness from Pyth Network',
        message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

// Handle other HTTP methods
export async function POST(): Promise<NextResponse> {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PUT(): Promise<NextResponse> {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE(): Promise<NextResponse> {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}