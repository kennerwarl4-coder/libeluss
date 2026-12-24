// Gerado a partir do banco real por "supabase gen types". Não edite à mão.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "accounts": {
                  Row: {
                    "id": string,"initial_cents": number,"kind": Database["public"]['Enums']["account_kind"],"name": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"initial_cents"?: number,"kind": Database["public"]['Enums']["account_kind"],"name": string,"workspace_id"?: string
                  }
                  Update: {
                    "id"?: string,"initial_cents"?: number,"kind"?: Database["public"]['Enums']["account_kind"],"name"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "accounts_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"activity_log": {
                  Row: {
                    "action": string,"at": string,"changes": NonNullable<Json>,"entity": string,"entity_id": string,"id": number,"offer_id": string | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"at"?: string,"changes": NonNullable<Json>,"entity": string,"entity_id": string,"id"?: never,"offer_id"?: string | null,"workspace_id": string
                  }
                  Update: {
                    "action"?: string,"at"?: string,"changes"?: NonNullable<Json>,"entity"?: string,"entity_id"?: string,"id"?: never,"offer_id"?: string | null,"workspace_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"assets": {
                  Row: {
                    "created_at": string,"id": string,"kind": Database["public"]['Enums']["asset_kind"],"note": string | null,"offer_id": string,"price_cents": number | null,"title": string,"url": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["asset_kind"],"note"?: string | null,"offer_id": string,"price_cents"?: number | null,"title": string,"url": string,"workspace_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["asset_kind"],"note"?: string | null,"offer_id"?: string,"price_cents"?: number | null,"title"?: string,"url"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "assets_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"checklist_items": {
                  Row: {
                    "done_at": string | null,"essential": boolean,"front": Database["public"]['Enums']["check_front"],"id": string,"label": string,"offer_id": string,"position": number,"proof": string | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "done_at"?: string | null,"essential"?: boolean,"front": Database["public"]['Enums']["check_front"],"id"?: string,"label": string,"offer_id": string,"position"?: number,"proof"?: string | null,"workspace_id"?: string
                  }
                  Update: {
                    "done_at"?: string | null,"essential"?: boolean,"front"?: Database["public"]['Enums']["check_front"],"id"?: string,"label"?: string,"offer_id"?: string,"position"?: number,"proof"?: string | null,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "checklist_items_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"daily_metrics": {
                  Row: {
                    "ad_cost_cents": number | null,"ad_tax_cents": number,"day": string,"fees_cents": number,"gross_cents": number,"id": string,"media_cents": number,"net_cents": number | null,"offer_id": string,"orders": number,"refunds_cents": number,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_cost_cents"?: never,"ad_tax_cents"?: number,"day": string,"fees_cents"?: number,"gross_cents"?: number,"id"?: string,"media_cents"?: number,"net_cents"?: never,"offer_id": string,"orders"?: number,"refunds_cents"?: number,"updated_at"?: string,"workspace_id"?: string
                  }
                  Update: {
                    "ad_cost_cents"?: never,"ad_tax_cents"?: number,"day"?: string,"fees_cents"?: number,"gross_cents"?: number,"id"?: string,"media_cents"?: number,"net_cents"?: never,"offer_id"?: string,"orders"?: number,"refunds_cents"?: number,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_metrics_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"goals": {
                  Row: {
                    "criterion": string,"due_on": string,"id": string,"initial_value": number,"kind": Database["public"]['Enums']["goal_kind"],"manual_value": number | null,"metric": Database["public"]['Enums']["goal_metric"],"starts_on": string,"status": Database["public"]['Enums']["goal_status"],"target_value": number | null,"title": string,"unit": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criterion": string,"due_on": string,"id"?: string,"initial_value"?: number,"kind"?: Database["public"]['Enums']["goal_kind"],"manual_value"?: number | null,"metric"?: Database["public"]['Enums']["goal_metric"],"starts_on": string,"status"?: Database["public"]['Enums']["goal_status"],"target_value"?: number | null,"title": string,"unit"?: string,"workspace_id"?: string
                  }
                  Update: {
                    "criterion"?: string,"due_on"?: string,"id"?: string,"initial_value"?: number,"kind"?: Database["public"]['Enums']["goal_kind"],"manual_value"?: number | null,"metric"?: Database["public"]['Enums']["goal_metric"],"starts_on"?: string,"status"?: Database["public"]['Enums']["goal_status"],"target_value"?: number | null,"title"?: string,"unit"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "goals_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"notes": {
                  Row: {
                    "body": string,"confidence": number | null,"created_at": string,"day": string,"evidence": string | null,"hypothesis": string | null,"id": string,"is_override": boolean,"kind": Database["public"]['Enums']["note_kind"],"offer_id": string | null,"search": unknown,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"confidence"?: number | null,"created_at"?: string,"day"?: string,"evidence"?: string | null,"hypothesis"?: string | null,"id"?: string,"is_override"?: boolean,"kind": Database["public"]['Enums']["note_kind"],"offer_id"?: string | null,"search"?: never,"workspace_id"?: string
                  }
                  Update: {
                    "body"?: string,"confidence"?: number | null,"created_at"?: string,"day"?: string,"evidence"?: string | null,"hypothesis"?: string | null,"id"?: string,"is_override"?: boolean,"kind"?: Database["public"]['Enums']["note_kind"],"offer_id"?: string | null,"search"?: never,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notes_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"offer_items": {
                  Row: {
                    "active": boolean,"checkout_url": string | null,"description": string | null,"id": string,"kind": Database["public"]['Enums']["item_kind"],"name": string,"offer_id": string,"position": number,"price_cents": number | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"checkout_url"?: string | null,"description"?: string | null,"id"?: string,"kind": Database["public"]['Enums']["item_kind"],"name": string,"offer_id": string,"position"?: number,"price_cents"?: number | null,"workspace_id"?: string
                  }
                  Update: {
                    "active"?: boolean,"checkout_url"?: string | null,"description"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["item_kind"],"name"?: string,"offer_id"?: string,"position"?: number,"price_cents"?: number | null,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "offer_items_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"offers": {
                  Row: {
                    "arguments": string | null,"audience": string | null,"blocker": string | null,"created_at": string,"desires": string | null,"differentiators": string | null,"est_price_cents": number | null,"feasible_ok": boolean | null,"guarantee_days": number | null,"id": string,"launched_on": string | null,"legal_notes": string | null,"legal_ok": boolean | null,"lt_code": string | null,"market_notes": string | null,"max_cpa_cents": number | null,"mechanism": string | null,"mode": Database["public"]['Enums']["offer_mode"] | null,"name": string,"next_action": string | null,"next_action_due": string | null,"niche": string | null,"objections": string | null,"op_code": string,"priority": number,"problem": string | null,"product_idea": string | null,"promise": string | null,"review_on": string | null,"s_demand": number | null,"s_diff": number | null,"s_ease": number | null,"s_pain": number | null,"s_ticket": number | null,"score": number | null,"stage": Database["public"]['Enums']["offer_stage"],"stage_since": string,"status": Database["public"]['Enums']["offer_status"],"subniche": string | null,"updated_at": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "arguments"?: string | null,"audience"?: string | null,"blocker"?: string | null,"created_at"?: string,"desires"?: string | null,"differentiators"?: string | null,"est_price_cents"?: number | null,"feasible_ok"?: boolean | null,"guarantee_days"?: number | null,"id"?: string,"launched_on"?: string | null,"legal_notes"?: string | null,"legal_ok"?: boolean | null,"lt_code"?: string | null,"market_notes"?: string | null,"max_cpa_cents"?: number | null,"mechanism"?: string | null,"mode"?: Database["public"]['Enums']["offer_mode"] | null,"name": string,"next_action"?: string | null,"next_action_due"?: string | null,"niche"?: string | null,"objections"?: string | null,"op_code": string,"priority"?: number,"problem"?: string | null,"product_idea"?: string | null,"promise"?: string | null,"review_on"?: string | null,"s_demand"?: number | null,"s_diff"?: number | null,"s_ease"?: number | null,"s_pain"?: number | null,"s_ticket"?: number | null,"score"?: never,"stage"?: Database["public"]['Enums']["offer_stage"],"stage_since"?: string,"status"?: Database["public"]['Enums']["offer_status"],"subniche"?: string | null,"updated_at"?: string,"workspace_id"?: string
                  }
                  Update: {
                    "arguments"?: string | null,"audience"?: string | null,"blocker"?: string | null,"created_at"?: string,"desires"?: string | null,"differentiators"?: string | null,"est_price_cents"?: number | null,"feasible_ok"?: boolean | null,"guarantee_days"?: number | null,"id"?: string,"launched_on"?: string | null,"legal_notes"?: string | null,"legal_ok"?: boolean | null,"lt_code"?: string | null,"market_notes"?: string | null,"max_cpa_cents"?: number | null,"mechanism"?: string | null,"mode"?: Database["public"]['Enums']["offer_mode"] | null,"name"?: string,"next_action"?: string | null,"next_action_due"?: string | null,"niche"?: string | null,"objections"?: string | null,"op_code"?: string,"priority"?: number,"problem"?: string | null,"product_idea"?: string | null,"promise"?: string | null,"review_on"?: string | null,"s_demand"?: number | null,"s_diff"?: number | null,"s_ease"?: number | null,"s_pain"?: number | null,"s_ticket"?: number | null,"score"?: never,"stage"?: Database["public"]['Enums']["offer_stage"],"stage_since"?: string,"status"?: Database["public"]['Enums']["offer_status"],"subniche"?: string | null,"updated_at"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "offers_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"reviews": {
                  Row: {
                    "answers": NonNullable<Json>,"completed_at": string | null,"ends_on": string,"id": string,"kind": Database["public"]['Enums']["review_kind"],"snapshot": NonNullable<Json>,"starts_on": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"ends_on": string,"id"?: string,"kind": Database["public"]['Enums']["review_kind"],"snapshot"?: NonNullable<Json>,"starts_on": string,"workspace_id"?: string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"ends_on"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["review_kind"],"snapshot"?: NonNullable<Json>,"starts_on"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"routines": {
                  Row: {
                    "active": boolean,"id": string,"title": string,"weekdays": (number)[],"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"id"?: string,"title": string,"weekdays"?: (number)[],"workspace_id"?: string
                  }
                  Update: {
                    "active"?: boolean,"id"?: string,"title"?: string,"weekdays"?: (number)[],"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routines_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"tasks": {
                  Row: {
                    "blocker": string | null,"completed_at": string | null,"completed_on": string | null,"created_at": string,"due_on": string | null,"goal_id": string | null,"id": string,"is_main": boolean,"is_system": boolean,"kind": Database["public"]['Enums']["task_kind"],"moved": Database["public"]['Enums']["moved_kind"] | null,"offer_id": string | null,"planned_for": string | null,"position": number,"postponed": number,"proof": string | null,"routine_id": string | null,"status": Database["public"]['Enums']["task_status"],"title": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "blocker"?: string | null,"completed_at"?: string | null,"completed_on"?: string | null,"created_at"?: string,"due_on"?: string | null,"goal_id"?: string | null,"id"?: string,"is_main"?: boolean,"is_system"?: boolean,"kind"?: Database["public"]['Enums']["task_kind"],"moved"?: Database["public"]['Enums']["moved_kind"] | null,"offer_id"?: string | null,"planned_for"?: string | null,"position"?: number,"postponed"?: number,"proof"?: string | null,"routine_id"?: string | null,"status"?: Database["public"]['Enums']["task_status"],"title": string,"workspace_id"?: string
                  }
                  Update: {
                    "blocker"?: string | null,"completed_at"?: string | null,"completed_on"?: string | null,"created_at"?: string,"due_on"?: string | null,"goal_id"?: string | null,"id"?: string,"is_main"?: boolean,"is_system"?: boolean,"kind"?: Database["public"]['Enums']["task_kind"],"moved"?: Database["public"]['Enums']["moved_kind"] | null,"offer_id"?: string | null,"planned_for"?: string | null,"position"?: number,"postponed"?: number,"proof"?: string | null,"routine_id"?: string | null,"status"?: Database["public"]['Enums']["task_status"],"title"?: string,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tasks_routine_id_fkey"
      columns: ["routine_id"]
isOneToOne: false
      referencedRelation: "routines"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_workspace_id_goal_id_fkey"
      columns: ["workspace_id","goal_id"]
isOneToOne: false
      referencedRelation: "goal_progress"
      referencedColumns: ["workspace_id","id"]
    },{
      foreignKeyName: "tasks_workspace_id_goal_id_fkey"
      columns: ["workspace_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["workspace_id","id"]
    },{
      foreignKeyName: "tasks_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"test_rounds": {
                  Row: {
                    "budget_cents": number,"ended_on": string | null,"id": string,"justification": string | null,"max_cpa_cents": number,"number": number,"offer_id": string,"rule": NonNullable<Json>,"self_funded": boolean,"started_on": string,"suggested": string | null,"variable": string | null,"verdict": Database["public"]['Enums']["verdict"] | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "budget_cents": number,"ended_on"?: string | null,"id"?: string,"justification"?: string | null,"max_cpa_cents": number,"number": number,"offer_id": string,"rule": NonNullable<Json>,"self_funded"?: boolean,"started_on": string,"suggested"?: string | null,"variable"?: string | null,"verdict"?: Database["public"]['Enums']["verdict"] | null,"workspace_id"?: string
                  }
                  Update: {
                    "budget_cents"?: number,"ended_on"?: string | null,"id"?: string,"justification"?: string | null,"max_cpa_cents"?: number,"number"?: number,"offer_id"?: string,"rule"?: NonNullable<Json>,"self_funded"?: boolean,"started_on"?: string,"suggested"?: string | null,"variable"?: string | null,"verdict"?: Database["public"]['Enums']["verdict"] | null,"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "test_rounds_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"transactions": {
                  Row: {
                    "account_id": string,"amount_cents": number,"category": string,"created_at": string,"day": string,"fee_cents": number,"id": string,"kind": Database["public"]['Enums']["tx_kind"],"note": string | null,"offer_id": string | null,"signed_cents": number | null,"status": Database["public"]['Enums']["tx_status"],"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "account_id": string,"amount_cents": number,"category"?: string,"created_at"?: string,"day": string,"fee_cents"?: number,"id"?: string,"kind": Database["public"]['Enums']["tx_kind"],"note"?: string | null,"offer_id"?: string | null,"signed_cents"?: never,"status"?: Database["public"]['Enums']["tx_status"],"workspace_id"?: string
                  }
                  Update: {
                    "account_id"?: string,"amount_cents"?: number,"category"?: string,"created_at"?: string,"day"?: string,"fee_cents"?: number,"id"?: string,"kind"?: Database["public"]['Enums']["tx_kind"],"note"?: string | null,"offer_id"?: string | null,"signed_cents"?: never,"status"?: Database["public"]['Enums']["tx_status"],"workspace_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "transactions_workspace_id_account_id_fkey"
      columns: ["workspace_id","account_id"]
isOneToOne: false
      referencedRelation: "accounts"
      referencedColumns: ["workspace_id","id"]
    },{
      foreignKeyName: "transactions_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                },"workspaces": {
                  Row: {
                    "ad_tax_bp": number,"closing_hour": number,"created_at": string,"fee_per_order_cents": number,"id": string,"last_export_at": string | null,"name": string,"next_lt": number,"next_op": number,"owner_id": string,"phase": string,"reserve_cents": number,"tax_bp": number,"test_budget_cents": number,"test_pool_cents": number,"test_pool_since": string,"timezone": string,"weekly_day_goal": number,"wip_build": number,"wip_prove": number,"wip_ready": number,"wip_research": number,"wip_selected": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_tax_bp"?: number,"closing_hour"?: number,"created_at"?: string,"fee_per_order_cents"?: number,"id"?: string,"last_export_at"?: string | null,"name"?: string,"next_lt"?: number,"next_op"?: number,"owner_id": string,"phase"?: string,"reserve_cents"?: number,"tax_bp"?: number,"test_budget_cents"?: number,"test_pool_cents"?: number,"test_pool_since"?: string,"timezone"?: string,"weekly_day_goal"?: number,"wip_build"?: number,"wip_prove"?: number,"wip_ready"?: number,"wip_research"?: number,"wip_selected"?: number
                  }
                  Update: {
                    "ad_tax_bp"?: number,"closing_hour"?: number,"created_at"?: string,"fee_per_order_cents"?: number,"id"?: string,"last_export_at"?: string | null,"name"?: string,"next_lt"?: number,"next_op"?: number,"owner_id"?: string,"phase"?: string,"reserve_cents"?: number,"tax_bp"?: number,"test_budget_cents"?: number,"test_pool_cents"?: number,"test_pool_since"?: string,"timezone"?: string,"weekly_day_goal"?: number,"wip_build"?: number,"wip_prove"?: number,"wip_ready"?: number,"wip_research"?: number,"wip_selected"?: number
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "goal_progress": {
                  Row: {
                    "criterion": string,"current_value": number | null,"due_on": string,"id": string,"initial_value": number,"kind": Database["public"]['Enums']["goal_kind"],"manual_value": number | null,"metric": Database["public"]['Enums']["goal_metric"],"starts_on": string,"status": Database["public"]['Enums']["goal_status"],"target_value": number | null,"title": string,"unit": string,"workspace_id": string
                  }
                  ComputedFields: never
                  Insert: {
                           "criterion"?: string | null,"current_value"?: never,"due_on"?: string | null,"id"?: string | null,"initial_value"?: number | null,"kind"?: Database["public"]['Enums']["goal_kind"] | null,"manual_value"?: number | null,"metric"?: Database["public"]['Enums']["goal_metric"] | null,"starts_on"?: string | null,"status"?: Database["public"]['Enums']["goal_status"] | null,"target_value"?: number | null,"title"?: string | null,"unit"?: string | null,"workspace_id"?: string | null
                         }
                        Update: {
                           "criterion"?: string | null,"current_value"?: never,"due_on"?: string | null,"id"?: string | null,"initial_value"?: number | null,"kind"?: Database["public"]['Enums']["goal_kind"] | null,"manual_value"?: number | null,"metric"?: Database["public"]['Enums']["goal_metric"] | null,"starts_on"?: string | null,"status"?: Database["public"]['Enums']["goal_status"] | null,"target_value"?: number | null,"title"?: string | null,"unit"?: string | null,"workspace_id"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "goals_workspace_id_fkey"
      columns: ["workspace_id"]
isOneToOne: false
      referencedRelation: "workspaces"
      referencedColumns: ["id"]
    }
                  ]
                },"round_status": {
                  Row: {
                    "budget_cents": number,"cpa_cents": number | null,"days_running": number | null,"days_with_data": number,"ended_on": string | null,"id": string,"justification": string | null,"max_cpa_cents": number,"net_cents": number,"number": number,"offer_id": string,"orders": number,"recovery": number | null,"rule": NonNullable<Json>,"self_funded": boolean,"spent_cents": number,"started_on": string,"suggested": string | null,"suggestion": string | null,"variable": string | null,"verdict": Database["public"]['Enums']["verdict"] | null,"workspace_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "test_rounds_workspace_id_offer_id_fkey"
      columns: ["workspace_id","offer_id"]
isOneToOne: false
      referencedRelation: "offers"
      referencedColumns: ["workspace_id","id"]
    }
                  ]
                }
          }
          Functions: {
            "add_note":
{ Args: { "p_body": string,"p_kind": Database["public"]['Enums']["note_kind"],"p_offer": string,"p_override"?: boolean,"p_ws": string }; Returns: undefined
                           },
"add_transaction":
{ Args: { "p_account"?: string,"p_amount": number,"p_category"?: string,"p_day": string,"p_fee"?: number,"p_kind": Database["public"]['Enums']["tx_kind"],"p_note"?: string,"p_offer"?: string,"p_status"?: Database["public"]['Enums']["tx_status"] }; Returns: string
                           },
"alerts":
{ Args: Record<PropertyKey, never>; Returns: {
              "action": string,"kind": string,"offer_id": string,"severity": number,"title": string
            }[]
                           },
"bootstrap":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"cash_position":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"check_wip":
{ Args: { "p_offer": string,"p_to": Database["public"]['Enums']["offer_stage"],"p_ws": string }; Returns: string
                           },
"close_day":
{ Args: { "p_difficulty": string,"p_done": string,"p_next": string }; Returns: undefined
                           },
"close_test":
{ Args: { "p_justification"?: string,"p_learning": string,"p_review_on"?: string,"p_round": string,"p_verdict": Database["public"]['Enums']["verdict"] }; Returns: undefined
                           },
"complete_week":
{ Args: { "p_error": string,"p_improve": string,"p_monday": string,"p_priorities": (string)[],"p_stop": string }; Returns: undefined
                           },
"continue_test":
{ Args: { "p_round": string }; Returns: undefined
                           },
"create_idea":
{ Args: { "p_name": string,"p_problem"?: string }; Returns: string
                           },
"default_checklist":
{ Args: { "p_offer": string,"p_ws": string }; Returns: undefined
                           },
"export_all":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"fail":
{ Args: { "code": string,"info"?: Json,"msg": string }; Returns: undefined
                           },
"finish_task":
{ Args: { "p_id": string,"p_moved"?: Database["public"]['Enums']["moved_kind"],"p_proof"?: string }; Returns: undefined
                           },
"gate":
{ Args: { "p_offer": string,"p_to": Database["public"]['Enums']["offer_stage"] }; Returns: {
              "item": string,"locked": boolean,"ok": boolean
            }[]
                           },
"get_offer":
{ Args: { "p_id": string }; Returns: {
              "arguments": string | null,
"audience": string | null,
"blocker": string | null,
"created_at": string,
"desires": string | null,
"differentiators": string | null,
"est_price_cents": number | null,
"feasible_ok": boolean | null,
"guarantee_days": number | null,
"id": string,
"launched_on": string | null,
"legal_notes": string | null,
"legal_ok": boolean | null,
"lt_code": string | null,
"market_notes": string | null,
"max_cpa_cents": number | null,
"mechanism": string | null,
"mode": Database["public"]['Enums']["offer_mode"] | null,
"name": string,
"next_action": string | null,
"next_action_due": string | null,
"niche": string | null,
"objections": string | null,
"op_code": string,
"priority": number,
"problem": string | null,
"product_idea": string | null,
"promise": string | null,
"review_on": string | null,
"s_demand": number | null,
"s_diff": number | null,
"s_ease": number | null,
"s_pain": number | null,
"s_ticket": number | null,
"score": number | null,
"stage": Database["public"]['Enums']["offer_stage"],
"stage_since": string,
"status": Database["public"]['Enums']["offer_status"],
"subniche": string | null,
"updated_at": string,
"workspace_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "offers"
        isOneToOne: true
        isSetofReturn: false
      } },
"get_today":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"import_all":
{ Args: { "p": Json }; Returns: undefined
                           },
"move_offer":
{ Args: { "p_offer": string,"p_reason"?: string,"p_to": Database["public"]['Enums']["offer_stage"] }; Returns: Json
                           },
"my_ws":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"need_ws":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"op_today":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"open_day":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"open_test":
{ Args: { "p_budget": number,"p_max_cpa": number,"p_offer": string,"p_reason"?: string,"p_started_on"?: string,"p_variable"?: string }; Returns: string
                           },
"plan_task":
{ Args: { "p_id": string,"p_to"?: string }; Returns: undefined
                           },
"reconcile":
{ Args: { "p_account": string,"p_real": number }; Returns: number
                           },
"result_between":
{ Args: { "p_from": string,"p_to": string }; Returns: Json
                           },
"save_metrics":
{ Args: { "p_day": string,"p_reason"?: string,"p_rows": Json }; Returns: undefined
                           },
"search_all":
{ Args: { "q": string }; Returns: {
              "hint": string,"id": string,"offer_id": string,"title": string,"type": string
            }[]
                           },
"set_initial_balance":
{ Args: { "p_account": string,"p_amount": number }; Returns: undefined
                           },
"set_offer_status":
{ Args: { "p_learning"?: string,"p_offer": string,"p_reason"?: string,"p_review_on"?: string,"p_status": Database["public"]['Enums']["offer_status"] }; Returns: undefined
                           },
"set_reserve":
{ Args: { "p_amount": number,"p_reason": string }; Returns: undefined
                           },
"set_task_status":
{ Args: { "p_id": string,"p_status": Database["public"]['Enums']["task_status"] }; Returns: undefined
                           },
"set_transaction_status":
{ Args: { "p_day"?: string,"p_id": string,"p_status": Database["public"]['Enums']["tx_status"] }; Returns: undefined
                           },
"valid_days":
{ Args: { "p_from": string,"p_to": string }; Returns: number
                           },
"week_numbers":
{ Args: { "p_monday": string }; Returns: Json
                           }
          }
          Enums: {
            "account_kind": "banco"|"plataforma"|"anuncios","asset_kind": "pagina"|"checkout"|"entrega"|"dominio"|"repositorio"|"documento"|"material"|"criativo"|"evidencia"|"concorrente"|"outro","check_front": "produto"|"pagina"|"criativos"|"infraestrutura"|"revisao","goal_kind": "meta"|"marco","goal_metric": "manual"|"ofertas_validadas"|"vereditos"|"dias_validos"|"reserva"|"lucro_medio_30d","goal_status": "ativa"|"concluida"|"nao_atingida"|"cancelada","item_kind": "plano"|"entregavel"|"bonus"|"order_bump"|"upsell"|"downsell","moved_kind": "etapa"|"dinheiro"|"meta"|"nada","note_kind": "decisao"|"alteracao"|"problema"|"aprendizado"|"hipotese"|"melhoria","offer_mode": "escala"|"manutencao","offer_stage": "ideia"|"pesquisa"|"selecionada"|"estruturacao"|"producao"|"pronta"|"validacao"|"otimizacao"|"validada","offer_status": "ativa"|"pausada"|"descartada"|"arquivada","review_kind": "diaria"|"semanal"|"mensal","task_kind": "entrega"|"tarefa"|"rotina","task_status": "a_fazer"|"fazendo"|"bloqueada"|"concluida"|"cancelada","tx_kind": "saque_plataforma"|"pagamento_anuncio"|"despesa"|"imposto"|"retirada"|"aporte"|"ajuste_entrada"|"ajuste_saida","tx_status": "prevista"|"confirmada"|"estornada","verdict": "validar"|"otimizar"|"pausar"|"descartar"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "account_kind": ["banco", "plataforma", "anuncios"],"asset_kind": ["pagina", "checkout", "entrega", "dominio", "repositorio", "documento", "material", "criativo", "evidencia", "concorrente", "outro"],"check_front": ["produto", "pagina", "criativos", "infraestrutura", "revisao"],"goal_kind": ["meta", "marco"],"goal_metric": ["manual", "ofertas_validadas", "vereditos", "dias_validos", "reserva", "lucro_medio_30d"],"goal_status": ["ativa", "concluida", "nao_atingida", "cancelada"],"item_kind": ["plano", "entregavel", "bonus", "order_bump", "upsell", "downsell"],"moved_kind": ["etapa", "dinheiro", "meta", "nada"],"note_kind": ["decisao", "alteracao", "problema", "aprendizado", "hipotese", "melhoria"],"offer_mode": ["escala", "manutencao"],"offer_stage": ["ideia", "pesquisa", "selecionada", "estruturacao", "producao", "pronta", "validacao", "otimizacao", "validada"],"offer_status": ["ativa", "pausada", "descartada", "arquivada"],"review_kind": ["diaria", "semanal", "mensal"],"task_kind": ["entrega", "tarefa", "rotina"],"task_status": ["a_fazer", "fazendo", "bloqueada", "concluida", "cancelada"],"tx_kind": ["saque_plataforma", "pagamento_anuncio", "despesa", "imposto", "retirada", "aporte", "ajuste_entrada", "ajuste_saida"],"tx_status": ["prevista", "confirmada", "estornada"],"verdict": ["validar", "otimizar", "pausar", "descartar"]
          }
        }
} as const
