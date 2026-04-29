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

    const hasH1 = $('h1').length > 0;
    const h1Text = hasH1 ? $('h1').first().text().trim() : null;

    const totalButtons = $('button, a.btn, a.button').length;
    const hasCTAs = totalButtons > 0;

    const hasMetaPixel = html.includes('fbq(') || html.includes('connect.facebook.net/en_US/fbevents.js');

    let score = 100;
    // CORREÇÃO 1: Usando const e tipando como array de strings
    const recommendations: string[] = [];

    if (!hasH1) {
      score -= 20;
      recommendations.push("Adicione uma tag <h1> clara na primeira dobra do site para definir a promessa principal.");
    }
    if (!hasCTAs) {
      score -= 30;
      recommendations.push("Não encontramos botões de ação claros. Garanta que seu Call to Action esteja visível.");
    }
    if (!hasMetaPixel) {
      score -= 30;
      recommendations.push("Atenção: O Pixel da Meta não foi detectado. Suas campanhas podem estar perdendo inteligência.");
    }

    return NextResponse.json({
      url_analisada: url,
      score_final: score,
      metricas: {
        possui_h1: hasH1,
        texto_h1: h1Text,
        total_botoes: totalButtons,
        pixel_meta_ativo: hasMetaPixel,
      },
      recomendacoes: recommendations
    });

  } catch (error) {
    // CORREÇÃO 2: Utilizando a variável error para debugar no terminal
    console.error("Falha na auditoria da URL:", error);
    return NextResponse.json({ error: 'Erro ao analisar a URL. Verifique se o link é válido.' }, { status: 500 });
  }
}