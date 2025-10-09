// src/pages/Home.jsx
import React, { useEffect, useState } from 'react';
import { collection, onSnapshot } from "firebase/firestore";
import { db } from '../firebase';
import logo from "../assets/Abdallah-designstyle-summer-m.png";
import { useNavigate } from 'react-router-dom';
import AnimalForm from './../Components/AnimalForm';

export default function Home() {
  const [isYellow, setIsYellow] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [maleCount, setMaleCount] = useState(0);
  const [femaleCount, setFemaleCount] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "animals"), (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data());
      setMaleCount(data.filter(a => a.gender === "ذكر").length);
      setFemaleCount(data.filter(a => a.gender === "أنثى").length);
    });

    return () => unsub();
  }, []);

  return (
    <>
      <nav className="bg-amber-100 dark:bg-gray-900 w-full z-20 top-0 start-0 border-b border-gray-200 dark:border-gray-600 mb-10">
        <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
          <a href="#" className="flex items-center space-x-2 rtl:space-x-reverse">
            <img src={logo} className="h-15" alt="Logo" />
            <span className="self-center text-2xl font-semibold whitespace-nowrap text-lime-600">أهلاً</span>
          </a>
          <div className="flex md:order-2 items-center ">
            <button type="button" className="text-white bg-amber-500 hover:bg-amber-600 font-medium rounded-lg text-sm px-4 py-2 text-center ">ملاحظات</button>
            <i className={isYellow ? "fa-solid fa-bell text-3xl text-yellow-400 cursor-pointer" : "fa-solid fa-bell text-3xl cursor-pointer"} onClick={() => setIsYellow(!isYellow)}></i>
          </div>
        </div>
      </nav>

      <div id="default-carousel" className="absolute top-10 start-[5%] w-[90%] p-6 mt-23 bg-amber-100 rounded-lg border-2 shadow-2xl shadow-black" data-carousel="slide">
        <div className="relative h-50 overflow-hidden rounded-lg">
          <div className="duration-700 ease-in-out" data-carousel-item>
            <div className='flex justify-end'>
              <div className='flex items-center gap-1'>
                <p className='text-2xl'>التصنيف</p>
                <div className='h-8 w-8 bg-green-500 flex items-center justify-center rounded-full mt-2 p-3'>
                  <i className="fa-solid fa-venus-mars text-lg"></i>
                </div>
              </div>
            </div>
            <div className='flex items-center justify-around mt-10'>
              <p>إناث</p>
              <p>ذكور</p>
              <p>النوع</p>
            </div>
            <div className='flex items-center justify-around mt-10'>
              <p>{femaleCount}</p>
              <p>{maleCount}</p>
              <p>العدد</p>
            </div>
          </div>
        </div>
        <div className="absolute z-30 flex -translate-x-1/2 bottom-5 left-1/2 space-x-3 rtl:space-x-reverse">
          <button type="button" className="w-3 h-3 rounded-full" aria-current="true" aria-label="Slide 1" data-carousel-slide-to={0} />
          <button type="button" className={`w-3 h-3 rounded-full`} aria-current="false" aria-label="Slide 2" data-carousel-slide-to={1} />
        </div>
      </div>

      <div className='mt-90 mx-auto w-[90%] text-center'>
        <button
          onClick={() => setShowForm(prev => !prev)}
          className='bg-lime-500 w-full py-3 px-5 rounded-xl flex items-center justify-between'>
          <i className="fa-solid fa-cow text-3xl text-lime-700"></i>
          <div className='flex items-center gap-1'>
            <p className='text-xl font-bold'>إضافة رأس</p>
            <i className="fa-regular fa-square-plus text-xl mt-1 font-bold"></i>
          </div>
        </button>
      </div>

      {showForm && (
        <div className='w-[90%] mx-auto mt-4'>
          <AnimalForm />
        </div>
      )}

        <div className='w-[90%] mx-auto my-10 text-center'>
            <div className='flex items-center'>
                <button className='bg-amber-300 p-1.5 rounded-lg'><i class="fa-solid fa-magnifying-glass text-3xl"></i></button>
                <input className='w-full bg-amber-100 border-1 border-amber-200 rounded-lg text-end p-2' type="text" placeholder='إبحث برقم أو كلمة دلالية'/>
            </div>
        </div>

      <div className='flex items-center w-[90%] mx-auto my-10 text-center justify-around'>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg cursor-pointer border-4 border-black' onClick={() => navigate("/animals")}>
          <i className="fa-solid fa-cow text-3xl"></i>
          <p className='text-xl font-bold'>الأبقار</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-vial-virus text-3xl"></i>
          <p className='text-xl font-bold'>التطعيم</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-regular fa-clipboard text-3xl"></i>
          <p className='text-xl font-bold'>السجل المرضي</p>
        </div>
      </div>

      <div className='flex items-center w-[90%] mx-auto my-10 text-center justify-around'>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-cow text-3xl"></i>
          <p className='text-xl font-bold'>قريب الولادة</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-mars text-3xl"></i>
          <p className='text-xl font-bold'>الذكور</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-venus text-3xl"></i>
          <p className='text-xl font-bold'>الإناث</p>
        </div>
      </div>

      <div className='flex items-center w-[90%] mx-auto my-10 text-center justify-around'>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-list-check text-3xl"></i>
          <p className='text-xl font-bold'>الفحوصات</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-timeline text-3xl"></i>
          <p className='text-xl font-bold'>الغير منتجة</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-notes-medical text-3xl"></i>
          <p className='text-xl font-bold'>الصحة الوقائية</p>
        </div>
      </div>

      <div className='flex items-center w-[90%] mx-auto my-10 text-center justify-around'>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-skull text-3xl"></i>
          <p className='text-xl font-bold'>النفوق</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-cow text-3xl"></i>
          <p className='text-xl font-bold'>غير دافع</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-cow text-3xl"></i>
          <p className='text-xl font-bold'>الدافع</p>
        </div>
      </div>

      <div className='flex items-center w-[90%] mx-auto my-10 text-center justify-around'>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-cow text-3xl"></i>
          <p className='text-xl font-bold'>المتاومة</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-person-breastfeeding text-3xl"></i>
          <p className='text-xl font-bold'>المرضعات</p>
        </div>
        <div className='w-[30%] h-30 bg-amber-100 flex flex-col items-center justify-center gap-4 rounded-lg border-4 border-black'>
          <i className="fa-solid fa-glass-water text-3xl"></i>
          <p className='text-xl font-bold'>إنتاج حليب</p>
        </div>
      </div>
    </>
  );
}
