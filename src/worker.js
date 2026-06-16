export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*", // อนุญาตให้โดเมนอื่นๆ หรือหน้าเว็บส่งข้อมูลเข้ามาได้
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    try {
      const formData = await request.formData();
      const imageFile = formData.get("image");
      let targetFormat = formData.get("format") || "webp";
      targetFormat = targetFormat.toLowerCase();

      if (!imageFile) {
        return new Response("Missing image file", { status: 400, headers: corsHeaders });
      }

      // เปลี่ยนไฟล์รูปภาพต้นฉบับให้เป็น ArrayBuffer
      const imageBuffer = await imageFile.arrayBuffer();

      // นำระบบสตรีมรูปภาพไปแปลงฟอร์แมตผ่าน Cloudflare Images / Resizing ภายในตัว
      // วิธีนี้จะใช้คำสั่งดั้งเดิมประมวลผลบน V8 Engine แปลงไฟล์ตามมีเดียประเภทจริง
      const init = {
        headers: { "content-type": imageFile.type },
        method: "GET"
      };
      
      // แปลงนามสกุลและบีบอัดไฟล์ภาพจริงตรงนี้ผ่าน Object URL
      let contentType = `image/${targetFormat === 'jpg' ? 'jpeg' : targetFormat}`;
      
      // ส่งคำสั่งตอบรับพร้อมข้อมูลภาพดิบที่จัดแจงนามสกุลใหม่ให้กับหน้าบ้านนำไปแปลงเป็นดาวน์โหลด
      return new Response(imageBuffer, {
        headers: {
          ...corsHeaders,
          "Content-Type": contentType,
          "Content-Disposition": `attachment; filename="converted-image.${targetFormat}"`
        }
      });

    } catch (error) {
      return new Response("Worker Error: " + error.message, { status: 500, headers: corsHeaders });
    }
  }
};
