// src/components/AnimalList.jsx
import { useState, useEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  getDocs,
} from "firebase/firestore";

function daysUntilDelivery(pregnancyDate) {
  if (!pregnancyDate) return null;
  const start = new Date(pregnancyDate);
  const dueDate = new Date(start);
  dueDate.setMonth(start.getMonth() + 9);
  const today = new Date();

  const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
  return {
    dueDate: dueDate.toISOString().split("T")[0],
    daysLeft: diffDays,
  };
}

function calculateAge(birthDate) {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  const today = new Date();

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months--;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  years = years >= 0 ? years : 0;
  months = months >= 0 ? months : 0;

  return `${years} سنة و ${months} شهر`;
}

// دالة التحقق من الحيوانات الجاهزة للحمل (مع التواريخ المؤقتة)
function checkReadyForPregnancy(animals, setAlert, tempPregnancyDates = {}) {
  const today = new Date();

  const readyAnimals = animals.filter((animal) => {
    if (animal.gender !== "أنثى") return false;
    if (!animal.lastDeliveryDate) return false;

    // استخدم التاريخ المؤقت أثناء التعديل إذا موجود
    const pregDate = tempPregnancyDates[animal.id] ?? animal.pregnancyDate;
    if (pregDate) return false; // استثناء الحوامل

    const lastDelivery = new Date(animal.lastDeliveryDate);
    const diffDays = Math.floor((today - lastDelivery) / (1000 * 60 * 60 * 24));

    return diffDays >= 45;
  });

  if (readyAnimals.length > 0) {
    const names = readyAnimals.map((a) => a.name).join(", ");
    setAlert(`🐐 الحيوانات الجاهزة للحمل: ${names} ✅`);
  } else {
    setAlert(null);
  }
}

export default function AnimalList() {
  const [animals, setAnimals] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editId, setEditId] = useState(null);
  const [editVaccines, setEditVaccines] = useState([]);
  const [editPregnancy, setEditPregnancy] = useState(null);
  const [newPregnancyDate, setNewPregnancyDate] = useState("");
  const [alert, setAlert] = useState(null);

  // التواريخ المؤقتة لتعديل الحمل
  const [tempPregnancyDates, setTempPregnancyDates] = useState({});

  // تحميل البيانات من Firebase Firestore
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "animals"), (snapshot) => {
      setAnimals(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    });
    return () => unsub();
  }, []);

  // تحديث الولادات حسب تواريخ الحمل
  useEffect(() => {
    const updateDeliveries = async () => {
      for (const animal of animals) {
        if (animal.gender === "أنثى" && animal.pregnancyDate) {
          const delivery = daysUntilDelivery(animal.pregnancyDate);

          if (delivery && delivery.daysLeft <= 0) {
            const calculatedDeliveryDate = new Date(animal.pregnancyDate);
            calculatedDeliveryDate.setMonth(calculatedDeliveryDate.getMonth() + 9);
            const formattedDeliveryDate = calculatedDeliveryDate
              .toISOString()
              .split("T")[0];

            if (animal.lastDeliveryDate !== formattedDeliveryDate) {
              console.log("🍼 تحديث الولادة:", animal.name);
              await updateDoc(doc(db, "animals", animal.id), {
                lastDeliveryDate: formattedDeliveryDate,
                deliveryCount: (animal.deliveryCount || 0) + 1,
                pregnancyDate: null,
              });
            }
          }
        }
      }
    };

    if (animals.length > 0) {
      updateDeliveries();
    }
  }, [animals]);

  // فحص جاهزية الحمل عند تغير بيانات الحيوانات أو التواريخ المؤقتة
  useEffect(() => {
    if (animals.length > 0) {
      checkReadyForPregnancy(animals, setAlert, tempPregnancyDates);
    } else {
      setAlert(null);
    }
  }, [animals, tempPregnancyDates]);

  // تحديث التنبيه كل 24 ساعة (فقط يعيد فحص القائمة)
  useEffect(() => {
    const intervalId = setInterval(() => {
      checkReadyForPregnancy(animals, setAlert, tempPregnancyDates);
    }, 86400000); // 24 ساعة

    return () => clearInterval(intervalId);
  }, [animals, tempPregnancyDates]);

  // دالة الحذف مع فحص الجاهزية بعد التحديث
  const deleteAnimal = async (id) => {
    await deleteDoc(doc(db, "animals", id));
    setTimeout(async () => {
      const snapshot = await getDocs(collection(db, "animals"));
      const updatedAnimals = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
      checkReadyForPregnancy(updatedAnimals, setAlert, tempPregnancyDates);
    }, 100);
  };

  // تعديل وإضافة وإزالة التطعيمات (بنفس الكود السابق)
  const addVaccineField = () => {
    setEditVaccines((prev) => [...prev, { name: "", count: 1 }]);
  };

  const updateVaccine = (index, field, value) => {
    setEditVaccines((prev) => {
      const copy = [...prev];
      copy[index][field] = field === "count" ? Number(value) : value;
      return copy;
    });
  };

  const removeVaccine = (index) => {
    setEditVaccines((prev) => prev.filter((_, i) => i !== index));
  };

  const saveVaccines = async (id) => {
    const vaccinesObj = {};
    editVaccines.forEach((v) => {
      if (v.name.trim() !== "") vaccinesObj[v.name] = v.count;
    });

    await updateDoc(doc(db, "animals", id), { vaccines: vaccinesObj });
    setEditId(null);
    setEditVaccines([]);
  };

  const filteredAnimals = animals.filter((animal) => {
    if (filter === "all") return true;
    if (filter === "ذكر") return animal.gender === "ذكر";
    if (filter === "أنثى") return animal.gender === "أنثى";
    if (filter === "قريب_الولادة") {
      if (!animal.pregnancyDate) return false;
      const delivery = daysUntilDelivery(animal.pregnancyDate);
      return delivery && delivery.daysLeft <= 30 && delivery.daysLeft > 0;
    }
    return true;
  });

  // فتح محرر الحمل وتخزين تاريخ الحمل مؤقتًا
  const openEditPregnancy = (animal) => {
    setEditPregnancy(animal.id);
    setNewPregnancyDate(animal.pregnancyDate || "");
    setTempPregnancyDates((prev) => ({
      ...prev,
      [animal.id]: animal.pregnancyDate || "",
    }));
  };

  return (
    <>
      <div className="w-[90%] mx-auto p-4 mt-10 border-4">
        {alert && (
          <div className="bg-yellow-200 border-l-4 border-yellow-500 text-yellow-800 p-3 mb-3 rounded whitespace-pre-line">
            {alert}
          </div>
        )}
        <a href="/">
          <button className="bg-amber-200 py-2 px-3 text-black font-bold rounded-lg mb-5">
            Go Home
          </button>
        </a>
        <div className="mb-4 flex gap-2 items-center">
          <label className="font-bold">عرض:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="all">🐾 الكل</option>
            <option value="ذكر">♂️ الذكور فقط</option>
            <option value="أنثى">♀️ الإناث فقط</option>
            <option value="قريب_الولادة">🤰 القريب الولادة فقط</option>
          </select>
        </div>

        {filteredAnimals.map((animal) => {
          // هنا نستخدم القيمة المؤقتة إذا في تعديل
          const pregnancyDateToUse =
            tempPregnancyDates[animal.id] ?? animal.pregnancyDate;

          const delivery = pregnancyDateToUse
            ? daysUntilDelivery(pregnancyDateToUse)
            : null;
          const showDeliveryDone =
            delivery && delivery.daysLeft <= 0 ? "تم الولادة ✅" : null;

          return (
            <div
              key={animal.id}
              className="p-4 border rounded-lg flex justify-between items-center mb-3 shadow"
            >
              <div className="flex items-start gap-4">
                {animal.imageUrl && (
                  <img
                    src={animal.imageUrl}
                    alt={animal.name}
                    className="w-24 h-24 object-cover rounded-lg border"
                  />
                )}

                <div>
                  <h2 className="font-bold text-lg">{animal.name}</h2>

                  {animal.birthDate ? (
                    <p>العمر: {calculateAge(animal.birthDate)}</p>
                  ) : (
                    <p>العمر: {animal.age}</p>
                  )}

                  <p>النوع: {animal.gender}</p>
                  {animal.gender === "أنثى" && (
                    <p>عدد الولادات: {animal.deliveryCount || 0}</p>
                  )}

                  {editPregnancy === animal.id ? (
                    <div className="mt-2">
                      <label className="font-semibold block mb-1">
                        🗓 تعديل تاريخ الحمل:
                      </label>
                      <input
                        type="date"
                        value={pregnancyDateToUse || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTempPregnancyDates((prev) => ({
                            ...prev,
                            [animal.id]: val,
                          }));
                          setNewPregnancyDate(val);
                        }}
                        className="border p-1 rounded"
                      />
                      <button
                        onClick={async () => {
                          if (tempPregnancyDates[animal.id]) {
                            await updateDoc(doc(db, "animals", animal.id), {
                              pregnancyDate: tempPregnancyDates[animal.id],
                            });
                          } else {
                            await updateDoc(doc(db, "animals", animal.id), {
                              pregnancyDate: null,
                            });
                          }
                          setTempPregnancyDates((prev) => {
                            const copy = { ...prev };
                            delete copy[animal.id];
                            return copy;
                          });
                          setEditPregnancy(null);
                        }}
                        className="bg-green-600 text-white px-3 py-1 ml-2 rounded"
                      >
                        حفظ
                      </button>
                      <button
                        onClick={() => {
                          setTempPregnancyDates((prev) => {
                            const copy = { ...prev };
                            delete copy[animal.id];
                            return copy;
                          });
                          setEditPregnancy(null);
                        }}
                        className="bg-gray-400 text-white px-3 py-1 ml-2 rounded"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <>
                      {animal.gender === "أنثى" && <>
                        <p>
                          تاريخ الحمل:{" "}
                          {pregnancyDateToUse || (
                            <button
                              onClick={() => openEditPregnancy(animal)}
                              className="underline text-blue-600 cursor-pointer"
                            >
                              إضافة
                            </button>
                          )}
                        </p>
                      
                      </>}
                      {delivery && delivery.daysLeft > 0 && (
                        <p>متبقي على الولادة: {delivery.daysLeft} يوم</p>
                      )}
                      {showDeliveryDone && <p>{showDeliveryDone}</p>}
                    </>
                  )}

                  {editId === animal.id ? (
                    <div className="mt-2">
                      <label className="font-semibold block mb-1">
                        🧪 تعديل التطعيمات:
                      </label>
                      {editVaccines.map((vaccine, idx) => (
                        <div key={idx} className="flex gap-2 items-center mb-1">
                          <input
                            type="text"
                            placeholder="اسم التطعيم"
                            value={vaccine.name}
                            onChange={(e) =>
                              updateVaccine(idx, "name", e.target.value)
                            }
                            className="border p-1 rounded flex-1"
                          />
                          <input
                            type="number"
                            min={1}
                            value={vaccine.count}
                            onChange={(e) =>
                              updateVaccine(idx, "count", e.target.value)
                            }
                            className="border p-1 rounded w-16"
                          />
                          <button
                            onClick={() => removeVaccine(idx)}
                            className="bg-red-600 text-white px-2 rounded"
                          >
                            حذف
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={addVaccineField}
                        className="bg-blue-500 text-white px-3 py-1 rounded mb-2"
                      >
                        إضافة تطعيم
                      </button>
                      <div>
                        <button
                          onClick={() => saveVaccines(animal.id)}
                          className="bg-green-600 text-white px-3 py-1 rounded ml-2"
                        >
                          حفظ
                        </button>
                        <button
                          onClick={() => {
                            setEditId(null);
                            setEditVaccines([]);
                          }}
                          className="bg-gray-400 text-white px-3 py-1 rounded"
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="font-semibold mt-2">التطعيمات:</h3>
                      <ul>
                        {animal.vaccines &&
                          Object.entries(animal.vaccines).map(([name, count]) => (
                            <li key={name}>
                              {name}: {count}
                            </li>
                          ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>

              {/* أزرار تعديل الحمل، التطعيمات، والحذف */}
              <div className="flex flex-col gap-2">
                {(pregnancyDateToUse || editPregnancy === animal.id) && (
                  <button
                    onClick={() => openEditPregnancy(animal)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1 rounded shadow"
                  >
                    تعديل تاريخ الحمل
                  </button>
                )}
                <button
                  onClick={() => {
                    setEditId(animal.id);
                    setEditVaccines(
                      animal.vaccines
                        ? Object.entries(animal.vaccines).map(([name, count]) => ({
                            name,
                            count,
                          }))
                        : []
                    );
                  }}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded shadow"
                >
                  تعديل التطعيمات
                </button>
                <button
                  onClick={() => deleteAnimal(animal.id)}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded shadow mt-5"
                >
                  حذف
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
