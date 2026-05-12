import React, { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const groceryCategories = [
  {
    name: "ألبان",
    items: [
      "روب", "بيض", "زبدة", "كريمه طبخ", "جبن سلطة", "جبن كيري", "جبن بوك",
      "جبن شدر", "جبن موزاريلا", "جبن شرائح", "جبن حلوم", "جبن مثلثات",
      "لبنة", "لبن", "حليب طازج", "حليب طويل", "عصائر", "حليب فراولة",
      "خضار مجمدة", "بطاطا مجمدة", "ذرة مجمدة", "تكة", "كباب", "نجتس",
      "برجر", "فيليه", "دجاج مجمد", "دجاج طازج", "صدور دجاج", "براتا مجمده"
    ],
  },
  {
    name: "منظفات",
    items: [
      "فازلين", "موس", "شامبو كبار", "شامبو صغار", "صابون جسم سائل",
      "معجون أسنان كبار", "معجون أسنان صغار", "صابون حجر", "صابون سائل لليد",
      "مناديل حمام", "معطر", "فوط يوميه", "فوط شهريه", "مناديل مطبخ",
      "مناديل علب", "أكياس زبالة 105", "أكياس زبالة 50", "اكياس لحم وخضرا",
      "قصدير", "بلاستيك", "صابون صحون", "إسفنج", "ليف", "ديتول الأرضية",
      "ديتول", "منظف مرحاض", "بخاخ زجاج", "كمفورت", "كلوريكس", "شامبو عباية",
      "صابون ملابس", "ملطف حمدان", "ملطف امل", "فحم", "سفره", "جف"
    ],
  },
  {
    name: "أكياس / مواد جافة",
    items: [
      "سكر", "كورن فليكس", "معكرونة", "اسباجتي", "إندومي", "شوربة اندومي",
      "عدس اصفر", "عدس أحمر", "فستق", "لوز", "نارجيل", "سمسم", "ملح",
      "فلفل", "كركم", "حبوب كزبرة", "كمون", "هيل", "مسمار", "قرفه",
      "سماق", "فلفل اسود", "تمر", "فشار", "طحين 1", "طحين 2", "طحين اصفر",
      "بسكويت نبيل", "شروبة كويكر", "فريكه", "نيدو", "دريم ويب", "نشا",
      "كريم كراميل", "جيلي", "PB", "F", "PS", "كاجو", "بطابطا عمان",
      "ترتيلا", "ليمون ناشف", "جلاتين"
    ],
  },
  {
    name: "معلبات",
    items: [
      "شاي اكياس", "شاي بودره", "شاي أخضر", "نسكافيه", "رينبو", "فول",
      "فاصوليا", "طحينية", "كاكاو نستله", "صلصة طماطم", "ماجي", "كاتشاب",
      "مايونيز", "شطه", "دبس الرمان", "خردل", "تونة", "قشطة", "أناناس",
      "كاسترد", "زيت زيتون", "زيت صالونة", "سمن", "تانج", "فيمتو", "عسل",
      "مربى", "زيتون أسود", "زيتون أخضر", "نستلة حليب مكثف", "نيوتيلا",
      "مشروم", "ذرة"
    ],
  },
  {
    name: "أخرى",
    items: ["fa"],
  },
];

const starterItems = groceryCategories.flatMap((category, categoryIndex) =>
  category.items.map((name, itemIndex) => ({
    id: categoryIndex * 1000 + itemIndex + 1,
    name,
    category: category.name,
  }))
);

export default function App() {
  const [items, setItems] = useState(starterItems);
  const [amounts, setAmounts] = useState({});
  const [shoppingList, setShoppingList] = useState([]);
  const [search, setSearch] = useState("");
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState(groceryCategories[0].name);
  const [message, setMessage] = useState("");
  const pdfRef = useRef(null);

  const filteredItems = useMemo(() => {
    return items.filter((item) =>
      `${item.name} ${item.category}`.toLowerCase().includes(search.toLowerCase())
    );
  }, [items, search]);

  const groupedItems = useMemo(() => {
    return groceryCategories
      .map((category) => ({
        name: category.name,
        items: filteredItems.filter((item) => item.category === category.name),
      }))
      .filter((category) => category.items.length > 0);
  }, [filteredItems]);

  const groupedShoppingList = useMemo(() => {
    const groups = {};
    shoppingList.forEach((item) => {
      groups[item.category] = groups[item.category] || [];
      groups[item.category].push(item);
    });
    return Object.entries(groups);
  }, [shoppingList]);

  function updateMainAmount(id, amount) {
    setAmounts({ ...amounts, [id]: amount });
  }

  function addToShoppingList(item) {
    const amount = amounts[item.id] || "";

    if (shoppingList.some((selected) => selected.id === item.id)) {
      setShoppingList(
        shoppingList.map((selected) =>
          selected.id === item.id ? { ...selected, amount } : selected
        )
      );
      return;
    }

    setShoppingList([...shoppingList, { ...item, amount }]);
  }

  function updateShoppingAmount(id, amount) {
    setShoppingList(
      shoppingList.map((item) => (item.id === id ? { ...item, amount } : item))
    );
    setAmounts({ ...amounts, [id]: amount });
  }

  function removeFromShoppingList(id) {
    setShoppingList(shoppingList.filter((item) => item.id !== id));
  }

  function addNewItem() {
    if (!newItemName.trim()) return;
    setItems([
      ...items,
      {
        id: Date.now(),
        name: newItemName.trim(),
        category: newItemCategory,
      },
    ]);
    setNewItemName("");
  }

  async function downloadPdf() {
    try {
      if (!pdfRef.current) return;

      if (shoppingList.length === 0) {
        setMessage("اختر أغراضاً أولاً قبل تحميل PDF.");
        return;
      }

      setMessage("جاري إنشاء ملف PDF...");

      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 6;
      const maxWidth = pageWidth - margin * 2;
      const maxHeight = pageHeight - margin * 2;

      const imageRatio = canvas.width / canvas.height;
      let imgWidth = maxWidth;
      let imgHeight = imgWidth / imageRatio;

      if (imgHeight > maxHeight) {
        imgHeight = maxHeight;
        imgWidth = imgHeight * imageRatio;
      }

      const x = (pageWidth - imgWidth) / 2;
      const y = margin;

      pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
      pdf.save("shopping-list.pdf");
      setMessage("تم إنشاء ملف PDF. تحقق من مجلد التحميلات.");
    } catch (error) {
      console.error(error);
      setMessage("حدث خطأ أثناء إنشاء ملف PDF.");
    }
  }

  return (
    <div className="page" dir="rtl">
      <header className="header">
        <div>
          <h1>أغراض الشهر</h1>
          <p>اكتب الكمية بجانب الغرض، اضغط إضافة، ثم حمّل قائمة التسوق PDF.</p>
        </div>
        <button className="download-button" onClick={downloadPdf}>
          تحميل PDF
        </button>
      </header>

      {message && <div className="message">{message}</div>}

      <section className="add-card">
        <h2>إضافة غرض جديد</h2>
        <div className="add-row">
          <input
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            placeholder="اسم الغرض"
          />
          <select
            value={newItemCategory}
            onChange={(e) => setNewItemCategory(e.target.value)}
          >
            {groceryCategories.map((category) => (
              <option key={category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
          <button onClick={addNewItem}>إضافة</button>
        </div>
      </section>

      <main className="layout">
        <section className="main-list">
          <div className="section-title">
            <h2>القائمة الرئيسية</h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث..."
            />
          </div>

          <div className="category-grid">
            {groupedItems.map((category) => (
              <div className="category-card" key={category.name}>
                <h3>{category.name}</h3>
                <div className="item-grid">
                  {category.items.map((item) => {
                    const selected = shoppingList.some((x) => x.id === item.id);
                    return (
                      <div className={selected ? "item-row selected" : "item-row"} key={item.id}>
                        <span>{item.name}</span>
                        <input
                          value={amounts[item.id] || ""}
                          onChange={(e) => updateMainAmount(item.id, e.target.value)}
                          placeholder="الكمية"
                        />
                        <button onClick={() => addToShoppingList(item)}>
                          {selected ? "تحديث" : "إضافة"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="shopping-card">
          <div className="shopping-header">
            <h2>قائمة التسوق</h2>
            <span>{shoppingList.length}</span>
          </div>

          <div className="pdf-sheet">
            {shoppingList.length === 0 ? (
              <p className="empty">اختر الأغراض من القائمة الرئيسية.</p>
            ) : (
              groupedShoppingList.map(([categoryName, categoryItems]) => (
                <div key={categoryName} className="shopping-group">
                  <h3>{categoryName}</h3>
                  {categoryItems.map((item) => (
                    <div className="shopping-item" key={item.id}>
                      <strong>{item.name}</strong>
                      <input
                        value={item.amount}
                        onChange={(e) => updateShoppingAmount(item.id, e.target.value)}
                        placeholder="الكمية"
                      />
                      <button onClick={() => removeFromShoppingList(item.id)}>
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>

          <div className="pdf-hidden-wrapper">
            <div ref={pdfRef} className="compact-pdf-sheet">
              <h1>قائمة التسوق</h1>
              {groupedShoppingList.map(([categoryName, categoryItems]) => (
                <div key={categoryName} className="compact-category">
                  <h2>{categoryName}</h2>
                  <div className="compact-items">
                    {categoryItems.map((item) => (
                      <div className="compact-item" key={item.id}>
                        <span className="compact-name">{item.name}</span>
                        <span className="compact-amount">{item.amount || "-"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
