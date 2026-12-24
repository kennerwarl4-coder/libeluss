// Toda escrita passa por aqui. As ações sensíveis são funções do banco; o resto são os
// campos simples que o banco permite gravar direto. Cada bloco acrescenta as suas ações.
import type { Database } from './database.types';
import type { Asset, Check, GateItem, Item, Note, OfferPatch, Stage, Status, Today } from './domain';
import type { Result } from './finance';
import { toAppError } from './errors';
import { supabase } from './supabase';

type Reply = { data: unknown; error: unknown };

/** Espera a resposta e transforma qualquer recusa em AppError. */
export async function take<T>(request: PromiseLike<Reply>): Promise<T> {
  let reply: Reply;
  try {
    reply = await request;
  } catch (error) {
    throw toAppError(error);
  }
  if (reply.error) throw toAppError(reply.error);
  return reply.data as T;
}

type Action = keyof Database['public']['Functions'];
export const call = <T>(name: Action, args?: Record<string, unknown>) => take<T>(supabase.rpc(name, args as never));

export const bootstrap = () => call<string>('bootstrap');
export const openDay = () => call<Today>('open_day');
export const createIdea = (name: string, problem: string | null = null) =>
  call<string>('create_idea', { p_name: name, p_problem: problem });
export const gate = (offer: string, to: Stage) => call<GateItem[]>('gate', { p_offer: offer, p_to: to });
export const moveOffer = (offer: string, to: Stage, reason: string | null = null) =>
  call<{ stage: Stage; lt_code: string | null }>('move_offer', { p_offer: offer, p_to: to, p_reason: reason });
export const setOfferStatus = (
  offer: string,
  status: Status,
  extra: { reason?: string; reviewOn?: string; learning?: string } = {},
) =>
  call<null>('set_offer_status', {
    p_offer: offer,
    p_status: status,
    p_reason: extra.reason || null,
    p_review_on: extra.reviewOn || null,
    p_learning: extra.learning || null,
  });
export const resultBetween = (from: string, to: string) => call<Result>('result_between', { p_from: from, p_to: to });

// Campos simples

export const updateOffer = (id: string, patch: OfferPatch) =>
  take<null>(supabase.from('offers').update(patch).eq('id', id));

type NewItem = Pick<Item, 'kind' | 'name' | 'price_cents' | 'position'> & Partial<Item>;
export const addItem = (offer: string, item: NewItem) =>
  take<null>(supabase.from('offer_items').insert({ ...item, offer_id: offer }));
export const updateItem = (id: string, patch: Partial<Item>) =>
  take<null>(supabase.from('offer_items').update(patch).eq('id', id));
export const removeItem = (id: string) => take<null>(supabase.from('offer_items').delete().eq('id', id));

export const addCheck = (offer: string, check: Pick<Check, 'front' | 'label' | 'essential' | 'position'>) =>
  take<null>(supabase.from('checklist_items').insert({ ...check, offer_id: offer }));
export const updateCheck = (id: string, patch: Partial<Check>) =>
  take<null>(supabase.from('checklist_items').update(patch).eq('id', id));

type NewAsset = Pick<Asset, 'kind' | 'title' | 'url' | 'price_cents'> & Partial<Asset>;
export const addAsset = (offer: string, asset: NewAsset) =>
  take<null>(supabase.from('assets').insert({ ...asset, offer_id: offer }));
export const removeAsset = (id: string) => take<null>(supabase.from('assets').delete().eq('id', id));

export const addNote = (offer: string | null, note: Pick<Note, 'kind' | 'body'>) =>
  take<null>(
    supabase
      .from('notes')
      .insert({ ...note, offer_id: offer, hypothesis: note.kind === 'hipotese' ? 'aberta' : null }),
  );
export const settleHypothesis = (id: string, hypothesis: 'confirmada' | 'rejeitada', evidence: string) =>
  take<null>(supabase.from('notes').update({ hypothesis, evidence }).eq('id', id));
