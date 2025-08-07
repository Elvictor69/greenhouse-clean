export interface SensorData {
  id: string;
  greenhouse_id: string;
  sensor_type: "temperature" | "humidity" | "soil_humidity" | "distance" | "light";
  value: number;
  created_at: string;
}

export interface ControlData {
  greenhouse_id: string;
  mode: "auto" | "manual";
  light: boolean;
  irrigation: boolean;
  ventilation: boolean;
  tank_fill: boolean;
  updated_at: string;
}
