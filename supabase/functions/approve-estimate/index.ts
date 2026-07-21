import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PUT, DELETE",
};

serve(async (req) => {
  // 1. Handle OPTIONS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration environment variables.");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { estimateId, action } = await req.json();

    if (!estimateId) {
      return new Response(
        JSON.stringify({ error: "Missing estimateId parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "reject") {
      // Handle rejection
      const { error: estErr } = await supabase
        .from("estimates")
        .update({ status: "Rejected", updated_at: new Date().toISOString() })
        .eq("id", estimateId);

      if (estErr) throw estErr;

      return new Response(
        JSON.stringify({ success: true, message: "Estimate declined successfully" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else if (action === "approve") {
      // 1. Fetch the estimate details
      const { data: estimate, error: estFetchErr } = await supabase
        .from("estimates")
        .select("*")
        .eq("id", estimateId)
        .single();

      if (estFetchErr || !estimate) {
        throw new Error(estFetchErr?.message || "Estimate not found");
      }

      const userId = estimate.user_id;

      // 2. Load the associated Lead
      let lead = null;
      if (estimate.lead_id) {
        const { data: leadData } = await supabase
          .from("leads")
          .select("*")
          .eq("id", estimate.lead_id)
          .single();
        lead = leadData;
      }

      // 3. Find or Create Customer
      let customerId = estimate.customer_id;
      let customer = null;

      if (customerId) {
        const { data: custData } = await supabase
          .from("customers")
          .select("*")
          .eq("id", customerId)
          .single();
        customer = custData;
      }

      if (!customer && lead) {
        // Try searching for an existing customer by email or name
        const { data: existingCusts } = await supabase
          .from("customers")
          .select("*")
          .eq("user_id", userId);

        customer = existingCusts?.find((c: any) => 
          (c.email && lead.email && c.email.toLowerCase() === lead.email.toLowerCase()) ||
          (c.name && lead.name && c.name.toLowerCase() === lead.name.toLowerCase())
        ) || null;
      }

      if (!customer && lead) {
        // Create a new Customer
        const newCustomer = {
          user_id: userId,
          first_name: lead.first_name || lead.name?.split(" ")[0] || "",
          last_name: lead.last_name || lead.name?.split(" ").slice(1).join(" ") || "",
          name: lead.name || `${lead.first_name || ""} ${lead.last_name || ""}`.trim(),
          phone: lead.phone || "",
          email: lead.email || "",
          address: lead.address || "",
          city: lead.city || "",
          state: lead.state || "",
          zip_code: lead.zip_code || "",
          notes: `Converted from lead ${lead.name} upon estimate approval\n` + (lead.notes || ""),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        const { data: insertedCust, error: custErr } = await supabase
          .from("customers")
          .insert(newCustomer)
          .select()
          .single();

        if (custErr) throw custErr;
        customer = insertedCust;
        customerId = insertedCust.id;
      }

      if (!customerId && customer) {
        customerId = customer.id;
      }

      // 4. Update Estimate with Approved Status and customer_id
      const { error: estUpdateErr } = await supabase
        .from("estimates")
        .update({
          status: "Approved",
          customer_id: customerId,
          updated_at: new Date().toISOString()
        })
        .eq("id", estimateId);

      if (estUpdateErr) throw estUpdateErr;

      // 5. Update Lead Status if exists
      if (lead) {
        const leadUpdate = { 
          converted: true, 
          converted_customer_id: customerId, 
          status: "Won", 
          updated_at: new Date().toISOString() 
        };
        await supabase.from("leads").update(leadUpdate).eq("id", lead.id);
      }

      // 6. Create or Update Related Job
      const { data: existingJobs } = await supabase
        .from("jobs")
        .select("*")
        .eq("estimate_id", estimateId);

      const existingJob = existingJobs?.[0] || null;

      // Determine date & time
      const scheduledDate = estimate.scheduled_date || estimate.date || lead?.preferred_date || new Date().toISOString().split("T")[0];
      const arrivalTime = estimate.scheduled_time || estimate.time || lead?.preferred_time || "09:00 AM";

      if (existingJob) {
        // Update Job
        const updatedJobPayload = {
          customer_id: customerId,
          service_name: estimate.services?.join(", ") || lead?.service_name || lead?.service_type || "",
          scheduled_date: scheduledDate,
          arrival_time: arrivalTime,
          address: estimate.customer_address || customer?.address || "",
          city: estimate.customer_city || customer?.city || "",
          state: estimate.customer_state || customer?.state || "",
          zip_code: estimate.customer_zip || customer?.zip_code || "",
          notes: estimate.notes || "",
          updated_at: new Date().toISOString()
        };

        const { error: jobUpdateErr } = await supabase
          .from("jobs")
          .update(updatedJobPayload)
          .eq("id", existingJob.id);

        if (jobUpdateErr) throw jobUpdateErr;
      } else {
        // Create Job
        // Find latest job number
        const { data: allJobs } = await supabase
          .from("jobs")
          .select("job_number")
          .eq("user_id", userId);

        const latestJobNum = allJobs
          ?.filter((j: any) => j.job_number?.startsWith("JOB-"))
          ?.map((j: any) => parseInt(j.job_number.split("-")[1] || "0"))
          ?.sort((a: number, b: number) => b - a)?.[0] || 1000;

        const nextJobNum = latestJobNum + 1;

        const newJob = {
          user_id: userId,
          customer_id: customerId,
          estimate_id: estimateId,
          job_number: `JOB-${nextJobNum}`,
          service_name: estimate.services?.join(", ") || lead?.service_name || lead?.service_type || "",
          status: "Pending",
          scheduled_date: scheduledDate,
          arrival_time: arrivalTime,
          address: estimate.customer_address || customer?.address || "",
          city: estimate.customer_city || customer?.city || "",
          state: estimate.customer_state || customer?.state || "",
          zip_code: estimate.customer_zip || customer?.zip_code || "",
          notes: estimate.notes || "",
          internal_notes: "",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        const { data: insertedJob, error: jobInsertErr } = await supabase
          .from("jobs")
          .insert(newJob)
          .select()
          .single();

        if (jobInsertErr) throw jobInsertErr;

        if (insertedJob) {
          // Link job_id back to estimate
          await supabase
            .from("estimates")
            .update({ job_id: insertedJob.id })
            .eq("id", estimateId);
        }
      }

      return new Response(
        JSON.stringify({ success: true, message: "Estimate approved and job successfully synchronized" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      return new Response(
        JSON.stringify({ error: "Invalid action" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "An unexpected error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
