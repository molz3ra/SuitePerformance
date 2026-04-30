import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: 'A URL é obrigatória.' }, { status: 400 });
    }

    const response = await axios.get(url);
    const html = response.data;
    const $ = cheerio.load(html);

    // --- REGRAS DE ESTRUTURA ---
    const hasH1 = $('h1').length > 0;
    const h1Text = hasH1 ? $('h1').first().text().trim() : null;

    const totalButtons = $('button, a.btn, a.button').length;
    const hasCTAs = totalButtons > 0;
    const hasViewport = $('meta[name="viewport"]').length > 0;

    // --- REGRAS DE RASTREIO E CONVERSÃO ---
    const hasGoogleTags = html.includes('googletagmanager.com') || html.includes('gtag(') || html.includes('GTM-');
    
    // Pixels de Redes Sociais
    const hasMetaPixel = html.includes('fbq(') || html.includes('connect.facebook.net/en_US/fbevents.js');
    const hasTikTokPixel = html.includes('ttq.load') || html.includes('analytics.tiktok.com');
    const hasTwitterPixel = html.includes('twq(') || html.includes('static.ads-twitter.com');

    // Link de WhatsApp
    let hasWhatsApp = false;
    $('a').each((_, link) => {
      const href = $(link).attr('href');
      if (href && (href.includes('wa.me') || href.includes('api.whatsapp.com') || href.includes('whatsapp://'))) {
        hasWhatsApp = true;
      }
    });

    // --- SISTEMA DE PONTUAÇÃO ---
    let score = 100;
    const recommendations: string[] = [];

    if (!hasH1) {
      score -= 10;
      recommendations.push("Adicione uma tag <h1> clara na primeira dobra do site para definir a promessa principal.");
    }
    if (!hasCTAs) {
      score -= 15;
      recommendations.push("Não encontramos botões de ação claros. Garanta que seu Call to Action esteja visível.");
    }
    if (!hasViewport) {
      score -= 15;
      recommendations.push("Tag de Viewport ausente. Sua página pode quebrar ao ser aberta pelo celular.");
    }
    if (!hasGoogleTags) {
      score -= 15;
      recommendations.push("Google Analytics ou Tag Manager não detectados. Sem eles, você perde dados vitais.");
    }
    if (!hasWhatsApp) {
      score -= 10;
      recommendations.push("Nenhum link de WhatsApp encontrado. Oportunidade perdida de recuperação de vendas.");
    }
    if (!hasMetaPixel) {
      score -= 15;
      recommendations.push("Pixel da Meta (FB/IG) ausente. Essencial para remarketing e campanhas de conversão.");
    }
    if (!hasTikTokPixel) {
      score -= 10;
      recommendations.push("Pixel do TikTok não detectado. Uma grande oportunidade para escalar campanhas de vídeo curto.");
    }
    if (!hasTwitterPixel) {
      score -= 10;
      recommendations.push("Pixel do X (Twitter) ausente. Considere adicionar se o seu público for engajado na plataforma.");
    }

    return NextResponse.json({
      url_analisada: url,
      score_final: score < 0 ? 0 : score,
      metricas: {
        possui_h1: hasH1,
        texto_h1: h1Text,
        total_botoes: totalButtons,
        pixel_meta_ativo: hasMetaPixel,
        pixel_tiktok_ativo: hasTikTokPixel,
        pixel_twitter_ativo: hasTwitterPixel,
        google_tags_ativo: hasGoogleTags,
        whatsapp_ativo: hasWhatsApp,
        mobile_otimizado: hasViewport
      },
      recomendacoes: recommendations
    });

  } catch (error) {
    console.error("Falha na auditoria da URL:", error);
    return NextResponse.json({ error: 'Erro ao analisar a URL. Verifique se o link é válido ou permite rastreamento.' }, { status: 500 });
  }
}