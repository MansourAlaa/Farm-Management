// src/components/AnimalForm.jsx
import { useState } from "react";
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

function calculateAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear() + 1;
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export default function AnimalForm() {
  const [form, setForm] = useState({
    name: "",
    breed: "",
    gender: "",
    birthDate: "",
    pregnancyDate: "",
    vaccines: {},
    image: null,
  });

  const [vaccineInput, setVaccineInput] = useState("");

  const addVaccine = () => {
    if (vaccineInput.trim() === "") return;
    setForm((prev) => ({
      ...prev,
      vaccines: { ...prev.vaccines, [vaccineInput]: 1 },
    }));
    setVaccineInput("");
  };

  const removeVaccine = (vaccine) => {
    setForm((prev) => {
      const copy = { ...prev.vaccines };
      delete copy[vaccine];
      return { ...prev, vaccines: copy };
    });
  };

  const addAnimal = async (e) => {
    e.preventDefault();
    let imageUrl = "";

    if (form.image) {
      const data = new FormData();
      data.append("file", form.image);
      data.append("upload_preset", "my_uploads"); // من Cloudinary
      data.append("cloud_name", "djeiuvk9f"); // من Cloudinary

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/djeiuvk9f/image/upload`,
        {
          method: "POST",
          body: data,
        }
      );

      const uploaded = await res.json();
      imageUrl = uploaded.secure_url;
    }

    await addDoc(collection(db, "animals"), {
      name: form.name,
      breed: form.breed,
      gender: form.gender,
      birthDate: form.birthDate,
      age: calculateAge(form.birthDate),
      pregnancyDate: form.pregnancyDate || null,
      vaccines: form.vaccines,
      imageUrl: imageUrl || null,
    });

    setForm({
      name: "",
      breed: "",
      gender: "",
      birthDate: "",
      pregnancyDate: "",
      vaccines: {},
      image: null,
    });
  };

  return (
    <form
      onSubmit={addAnimal}
      className="mb-5 p-6 border rounded-lg shadow space-y-4"
    >
      <div>
        <label className="block mb-1 font-semibold">اسم الحيوان</label>
        <input
          type="text"
          placeholder="ادخل اسم الحيوان"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
          required
        />
      </div>

      <div>
        <label className="block mb-1 font-semibold">النوع</label>
        <select
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value })}
          className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
          required
        >
          <option value="">اختر النوع</option>
          <option value="ذكر">ذكر</option>
          <option value="أنثى">أنثى</option>
        </select>
      </div>

      <div>
        <label className="block mb-1 font-semibold">تاريخ الميلاد</label>
        <input
          type="date"
          value={form.birthDate}
          onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
          className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
          required
        />
      </div>

      {form.gender === "أنثى" && (
        <div>
          <label className="block mb-1 font-semibold">تاريخ الحمل</label>
          <input
            type="date"
            value={form.pregnancyDate}
            onChange={(e) =>
              setForm({ ...form, pregnancyDate: e.target.value })
            }
            className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>
      )}

      {/* ✅ التطعيمات (Input Text) */}
      <div>
        <label className="block mb-2 font-semibold">التطعيمات</label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            placeholder="اكتب اسم التطعيم"
            value={vaccineInput}
            onChange={(e) => setVaccineInput(e.target.value)}
            className="flex-1 border p-2 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <button
            type="button"
            onClick={addVaccine}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            ➕ إضافة
          </button>
        </div>

        {Object.keys(form.vaccines).length > 0 && (
          <ul className="list-disc list-inside space-y-1">
            {Object.keys(form.vaccines).map((v, i) => (
              <li key={i} className="flex justify-between items-center">
                <span>{v}</span>
                <button
                  type="button"
                  onClick={() => removeVaccine(v)}
                  className="text-red-500 hover:text-red-700"
                >
                  ❌
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label className="block mb-1 font-semibold">صورة الحيوان</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
          className="w-full"
          required
        />
      </div>

      <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold transition duration-200">
        ➕ إضافة الحيوان
      </button>
    </form>
  );
}
