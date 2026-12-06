import { Redis } from '@upstash/redis';
import { NextResponse } from 'next/server';

const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.ARCHIVIAZIONE_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.ARCHIVIAZIONE_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

const ORDERS_KEY = 'ghep420:orders:permanent';
const PRODUCTS_KEY = 'ghep420:products:permanent';
const MSG_TTL_SECONDS = 86400; // 24 ore

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    const type = searchParams.get('type');

    if (orderId) {
      const msgs = (await redis.get(`ghep420:chat:${orderId}`)) || [];
      return NextResponse.json({ messages: msgs });
    }

    if (type === 'products') {
      const products = (await redis.get(PRODUCTS_KEY)) || [
        { id: '1', name: 'Purple', price: '€ 20', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=400&q=80' },
        { id: '2', name: 'Piatella', price: '€ 20', image: 'https://images.unsplash.com/photo-1603565816030-6b384e95d510?auto=format&fit=crop&w=400&q=80' }
      ];
      return NextResponse.json({ products });
    }

    const orders = (await redis.get(ORDERS_KEY)) || [];
    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (body.type === 'order') {
      const orders = (await redis.get(ORDERS_KEY)) || [];
      const updated = [body.order, ...orders];
      await redis.set(ORDERS_KEY, updated);
      return NextResponse.json({ success: true, orders: updated });
    }

    if (body.type === 'products') {
      await redis.set(PRODUCTS_KEY, body.products);
      return NextResponse.json({ success: true, products: body.products });
    }

    if (body.type === 'message') {
      const key = `ghep420:chat:${body.orderId}`;
      const msgs = (await redis.get(key)) || [];
      const updated = [...msgs, body.message];
      await redis.set(key, updated, { ex: MSG_TTL_SECONDS });
      return NextResponse.json({ success: true, messages: updated });
    }

    return NextResponse.json({ error: 'Tipo richiesta non valido' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
