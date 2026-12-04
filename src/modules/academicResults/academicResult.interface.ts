import { Role } from "#db-client";

export const AcademicResult_Update_Fields = [
  "ssc_result",     
  "dakhil_result",  
  "hsc_result",     
  "alim_result",    
  "hons_result",    
  "fazil_result",   
  "masters_result", 
  "kamil",          
]  as const

export const Staff_Role_Name = [
  "SUPER_ADMIN",
  "TEACHER_ADMIN",
  "ADMIN",
  "MANAGEMENT",
  "ACADEMIC", 
  "GOVERNING_BODY",
] as const

export   interface IWhereData {
    id: string;
    current_role: Role;
    current_position: { position_name: string };
  }

export interface ISelectedData {
  current_position: {
    select: {
      position_name: boolean;
    };
  };
  current_role: boolean;
  academic_result: {
    select: {
      id: boolean;
    };
  };
}
