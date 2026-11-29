import { site } from './site';
import type { Offer, Product } from '../data/types';

type InquiryInput = {
  product?: Product;
  offer?: Offer;
  quantity?: number;
  buyerType?: string;
  company?: string;
  country?: string;
  notes?: string;
};

export function inquirySubject(input: InquiryInput = {}): string {
  if (input.product) {
    const code = input.offer ? ` / ${input.offer.code}` : '';
    return `Research quote request — ${input.product.name}${code}`;
  }
  return 'B2B research supply inquiry — Mingji Bio';
}

export function inquiryMessage(input: InquiryInput = {}): string {
  const lines: string[] = [];
  lines.push('Hello Mingji Bio team,');
  lines.push('');
  lines.push('I would like to request a written quotation for laboratory research material.');
  lines.push('');

  if (input.product) {
    lines.push(`Product: ${input.product.name}`);
    lines.push(`Catalog page: ${site.url}/products/${input.product.slug}/`);
    if (input.offer) {
      lines.push(`SKU: ${input.offer.sku}`);
      lines.push(`Code / pack: ${input.offer.code} — ${input.offer.packLabel}`);
      lines.push(`List price: $${input.offer.price.toFixed(2)} USD / box`);
      lines.push(`Actual content listed: ${input.offer.actualContent}`);
    }
    lines.push(`Quantity: ${input.quantity ?? 1} box(es)`);
  } else {
    lines.push('Products / SKUs of interest:');
    lines.push('Quantity per SKU:');
  }

  if (input.company) lines.push(`Company / institution: ${input.company}`);
  if (input.buyerType) lines.push(`Buyer type: ${input.buyerType}`);
  if (input.country) lines.push(`Ship-to country / state: ${input.country}`);
  if (input.notes) {
    lines.push('');
    lines.push('Additional requirements:');
    lines.push(input.notes);
  }

  lines.push('');
  lines.push('Please confirm:');
  lines.push('1. Current lot availability and lead time');
  lines.push('2. Lot-specific COA and actual content');
  lines.push('3. Packing, shipping method, freight and any duties');
  lines.push('4. Payment terms and quotation validity');
  lines.push('');
  lines.push('I confirm this material is for laboratory research use only and not for human or veterinary use.');
  lines.push('');
  lines.push('Thank you,');
  return lines.join('\n');
}

export function whatsappLink(message: string): string {
  return `${site.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function mailtoLink(subject: string, body: string): string {
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function productWhatsApp(product: Product, offer?: Offer): string {
  return whatsappLink(inquiryMessage({ product, offer }));
}

export function productMailto(product: Product, offer?: Offer): string {
  return mailtoLink(inquirySubject({ product, offer }), inquiryMessage({ product, offer }));
}

export function bulkWhatsApp(): string {
  return whatsappLink(inquiryMessage());
}

export function bulkMailto(): string {
  return mailtoLink(inquirySubject(), inquiryMessage());
}
