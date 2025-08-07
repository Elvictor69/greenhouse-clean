"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { SensorData, ControlData } from "../types/database";

const greenhouseId = "2bd2ea0f-ae6e-4506-9aa6-c6efeeeb8794";

export default function Dashboard() {
  const [sensorData, setSensorData] = useState<SensorData[]>([]);
  const [controlData, setControlData] = useState<ControlData | null>(null);

  useEffect(() => {
    // Carga inicial
    const fetchData = async () => {
      const { data: sensors } = await supabase
        .from("sensor_data")
        .select("*")
        .eq("greenhouse_id", greenhouseId)
        .order("created_at", { ascending: false })
        .limit(5);

      if (sensors) setSensorData(sensors);

      const { data: control } = await supabase
        .from("greenhouse_control")
        .select("*")
        .eq("greenhouse_id", greenhouseId)
        .single();

      if (control) setControlData(control);
    };

    fetchData();

    // Subscripciones en tiempo real
    const sensorChannel = supabase
      .channel("sensor_changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "sensor_data" }, (payload) => {
        if ((payload.new as SensorData)?.greenhouse_id === greenhouseId) {
          setSensorData((prev) => {
            // Insertar al inicio sólo si no está repetido
            const exists = prev.find(d => d.id === payload.new.id);
            if (exists) return prev;
            // Mantener máximo 5 elementos
            return [payload.new as SensorData, ...prev].slice(0, 5);
          });
        }
      })
      .subscribe();

    const controlChannel = supabase
      .channel("control_changes")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "greenhouse_control" }, (payload) => {
        if ((payload.new as ControlData)?.greenhouse_id === greenhouseId) {
          setControlData(payload.new as ControlData);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(sensorChannel);
      supabase.removeChannel(controlChannel);
    };
  }, []);

  const toggleControl = async (
    field: keyof Omit<ControlData, "greenhouse_id" | "mode" | "updated_at">
  ) => {
    if (!controlData) return;
    const { data, error } = await supabase
      .from("greenhouse_control")
      .update({ [field]: !controlData[field] })
      .eq("greenhouse_id", greenhouseId)
      .select()
      .single();

    if (data) setControlData(data);
    if (error) console.error("Error actualizando control:", error);
  };

  const toggleMode = async () => {
    if (!controlData) return;
    const newMode = controlData.mode === "auto" ? "manual" : "auto";
    const { data, error } = await supabase
      .from("greenhouse_control")
      .update({ mode: newMode })
      .eq("greenhouse_id", greenhouseId)
      .select()
      .single();

    if (data) setControlData(data);
    if (error) console.error("Error actualizando modo:", error);
  };

  return (
    <div className="p-6 font-sans max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">🌱 Dashboard del Invernadero</h1>

      {controlData && (
        <div className="mb-4">
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            onClick={toggleMode}
          >
            Cambiar a {controlData.mode === "auto" ? "Manual" : "Automático"}
          </button>
        </div>
      )}

      {controlData && controlData.mode === "manual" && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            onClick={() => toggleControl("light")}
            className={`p-4 rounded transition-colors duration-200 ${
              controlData.light ? "bg-yellow-400" : "bg-gray-300"
            }`}
          >
            💡 Luz: {controlData.light ? "Encendida" : "Apagada"}
          </button>
          <button
            onClick={() => toggleControl("irrigation")}
            className={`p-4 rounded transition-colors duration-200 ${
              controlData.irrigation ? "bg-blue-400" : "bg-gray-300"
            }`}
          >
            💧 Riego: {controlData.irrigation ? "Activo" : "Inactivo"}
          </button>
          <button
            onClick={() => toggleControl("ventilation")}
            className={`p-4 rounded transition-colors duration-200 ${
              controlData.ventilation ? "bg-green-400" : "bg-gray-300"
            }`}
          >
            🌬 Ventilación: {controlData.ventilation ? "Encendida" : "Apagada"}
          </button>
          <button
            onClick={() => toggleControl("tank_fill")}
            className={`p-4 rounded transition-colors duration-200 ${
              controlData.tank_fill ? "bg-purple-400" : "bg-gray-300"
            }`}
          >
            🛢 Llenado: {controlData.tank_fill ? "Activo" : "Inactivo"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {["temperature", "humidity", "soil_humidity", "distance", "light"].map((type) => {
          const item = sensorData.find((d) => d.sensor_type === type);
          if (!item) return (
            <div key={type} className="p-4 border rounded shadow bg-gray-50 text-gray-400">
              {type === "temperature" && <>🌡 Temp: --°C</>}
              {type === "humidity" && <>💧 Humedad: --%</>}
              {type === "soil_humidity" && <>🌱 Suelo: --%</>}
              {type === "distance" && <>📏 Distancia: --cm</>}
              {type === "light" && <>☀️ Luz: --</>}
            </div>
          );
          return (
            <div key={type} className="p-4 border rounded shadow">
              {type === "temperature" && <>🌡 Temp: {item.value}°C</>}
              {type === "humidity" && <>💧 Humedad: {item.value}%</>}
              {type === "soil_humidity" && <>🌱 Suelo: {item.value}%</>}
              {type === "distance" && <>📏 Distancia: {item.value}cm</>}
              {type === "light" && <>☀️ Luz: {item.value === 1 ? "Noche" : "Día"}</>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
