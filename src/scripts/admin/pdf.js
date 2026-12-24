// Customer PDF. Cost and margin are never included.
// The built-in PDF font has no rupee sign or Hindi letters, so money is written as "Rs." and text must be English.
const clean = (v) => String(v ?? "").replace(/₹/g, "Rs. ").replace(/→/g, "to").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-");
export async function makePdf({ t, p, inc, route, date, ref, contact }) {
  const all = clean([t.name, t.pickup, t.notes, ...t.plan].join(" "));
  if (/[^\x00-\xff]/.test(all)) throw new Error("The PDF supports English text only. Remove Hindi letters or emoji.");
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 38;
  const text = (v, { size = 11, bold = false, gap = 2 } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(28, 35, 64);
    for (const line of doc.splitTextToSize(clean(v), 180)) {
      if (y > 280) { doc.addPage(); y = 18; }
      doc.text(line, 15, y); y += size * 0.47;
    }
    y += gap;
  };
  doc.setFillColor(18, 24, 50).rect(0, 0, 210, 28, "F");
  doc.setTextColor(255, 255, 255).setFont("helvetica", "bold").setFontSize(18).text("My Trusted Trip", 15, 13);
  doc.setFont("helvetica", "normal").setFontSize(9).text(clean(contact), 15, 21);
  text(route, { size: 17, bold: true });
  text(`${p.days} day${p.days > 1 ? "s" : ""} / ${p.nights} night${p.nights === 1 ? "" : "s"}${ref ? `   Ref ${ref}` : ""}`, { gap: 6 });
  [["Customer", t.name], ["Mobile", t.phone], ["Pickup", t.pickup], ["Travel date", date], ["Travellers", t.persons], ["Vehicle", `${t.vehicle}${t.cars > 1 ? ` x ${t.cars}` : ""}`]].forEach(([k, v]) => text(`${k}: ${v || "-"}`, { gap: 1 }));
  y += 5; text("Day-wise plan", { size: 13, bold: true });
  t.plan.forEach((x, i) => text(`Day ${i + 1}: ${x}`));
  y += 4; text("Included", { size: 13, bold: true }); text(inc.join(", "));
  if (t.notes) text(t.notes);
  y += 4; text(`Total price: Rs. ${p.total.toLocaleString("en-IN")}`, { size: 16, bold: true });
  text(`Rs. ${p.perPerson.toLocaleString("en-IN")} per person`);
  text("Km and toll are estimates and will be confirmed before booking.", { size: 9 });
  return doc.output("blob");
}
