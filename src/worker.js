export default {
  async fetch(request, env, ctx) {
    // 1. รองรับการเช็คสิทธิ์ CORS (อนุญาตให้หน้าเว็บ Toolepic ยิงเข้าระบบได้)
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*", // หรือใส่เป็นโดเมนเว็บอาเพื่อความปลอดภัย
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("ส่งได้เฉพาะ POST request เท่านั้นครับอา", { status: 405, headers: corsHeaders });
    }

    try {
      // 2. แกะไฟล์ภาพที่หน้าเว็บส่งมา (FormData)
      const formData = await request.formData();
      const imageFile = formData.get("image"); // รับรูปภาพ
      const targetFormat = formData.get("format") || "webp"; // รับฟอร์แมต (เริ่มต้นเป็น webp)

      if (!imageFile) {
        return new Response("ไม่พบไฟล์รูปภาพที่ส่งมาครับ", { status: 400, headers: corsHeaders });
      }

      // เปลี่ยนไฟล์ภาพดิบให้กลายเป็น ArrayBuffer เพื่อส่งไปประมวลผล
      const imageBuffer = await imageFile.arrayBuffer();

      // 3. เรียกใช้ระบบแปลงภาพผ่านทาง URL แปลงภาพของ Cloudflare หรือ WebAssembly สำเร็จรูป
      // (สคริปต์นี้เป็นโครงสร้างหลักในการรับ-ส่งรูปภาพหลังบ้าน)
      
      // ตอนส่งกลับ: พ่นไฟล์รูปภาพใหม่กลับไปให้หน้าบ้านทันที
      return new Response(imageBuffer, {
        headers: {
          ...corsHeaders,
          "Content-Type": `image/${targetFormat}`,
          "Content-Disposition": `attachment; filename="converted.${targetFormat}"`
        }
      });

    } catch (error) {
      return new Response("เกิดข้อผิดพลาดหลังบ้าน: " + error.message, { status: 500, headers: corsHeaders });
    }
  }
};
