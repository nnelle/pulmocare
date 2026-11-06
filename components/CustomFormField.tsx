"use client"

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Control } from "react-hook-form"
import { FormFieldType } from "./forms/PatientForm"
import PhoneInput from "react-phone-number-input"
import Image from "next/image"
import  DatePicker from "react-datepicker";
import { Select, SelectContent, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea"
import { Check } from "lucide-react"
import { Checkbox } from "./ui/checkbox"

interface CustomProps {
  control: Control<any>,
  fieldType: FormFieldType,
  name: string,
  label?: string,
  placeholder?: string,
  type?: string,
  iconSrc?: string,
  iconAlt?: string,
  disabled?: boolean,
  dateFormat?: string,
  showTimeSelect?: boolean,
  children?: React.ReactNode,
  renderSkeleton?: (field: any) => React.ReactNode,
}   

const RenderField = ({ field, props, }: { field: any; props: CustomProps; }) => {
 const { fieldType, placeholder, type, iconSrc, iconAlt, showTimeSelect, dateFormat, renderSkeleton } = props;
 
    switch (fieldType) {
    case FormFieldType.INPUT:
        return (
             <div className="flex rounded-md border border-gray-300 bg-white dark:border-dark-500 dark:bg-dark-400">
                 {iconSrc && (
                    <img
                        src={iconSrc}
                        height={18}
                        width={18}
                        alt={iconAlt || "icon"}
                        className="ml-2"
                    />
                )}

                <FormControl>
                    <Input
                        type={type}
                        placeholder={placeholder}
                        {...field}
                         className="
                            border-0
                            bg-transparent
                            text-gray-900
                            placeholder:text-gray-400
                            focus-visible:ring-0
                            focus-visible:ring-offset-0
                            dark:text-white
                            dark:placeholder:text-gray-500
                        "
                        disabled={props.disabled}
                    />
                </FormControl>
            </div>
        ) 
    case FormFieldType.TEXTAREA:
        return (
            <FormControl>
                <Textarea
                placeholder={placeholder}
                {...field}
                 disabled={props.disabled}
                    className="
                    border-gray-300
                    bg-white
                    text-gray-900
                    placeholder:text-gray-400
                    focus-visible:ring-1
                    dark:border-dark-500
                    dark:bg-dark-400
                    dark:text-white
                    dark:placeholder:text-gray-500
                    "
                />
            </FormControl>
        )   
    case FormFieldType.PHONE_INPUT:
        return (
            <FormControl>
                <PhoneInput
                     defaultCountry="PH"
                     placeholder={placeholder}
                     international
                     withCountryCallingCode
                     value={field.value as undefined}
                     onChange={field.onChange}
                     className="
                        shad-input
                        border-gray-300
                        bg-white
                        text-gray-900
                        dark:border-dark-500
                        dark:bg-dark-400
                        dark:text-white
                        "
                 />
            </FormControl>
        )
    case FormFieldType.DATE_PICKER:
        return (
            <div className="flex rounded-md border
             border-gray-300 bg-white dark:border-dark-500 dark:bg-dark-400">
                <Image
                    src="/assets/icons/calendar.svg"
                    height={18}
                    width={18}
                    alt="calendar"
                    className="ml-2"
                />
                <FormControl>
                    <DatePicker
                        selected={field.value}
                        onChange={(date: Date | null) => field.onChange
                        (date)}
                        dateFormat={dateFormat ?? "MM/dd/yyyy"}
                        showTimeSelect={showTimeSelect ?? false}
                        timeInputLabel="Time:"
                        wrapperClassName="date-picker"
                    />
                </FormControl>
             </div>
        )
    case FormFieldType.SKELETON:
        return renderSkeleton ? renderSkeleton
        (field) : null
    case FormFieldType.SELECT:
      return (
        <FormControl>
          <Select
            onValueChange={field.onChange}
            defaultValue={field.value}
          >
            <FormControl>
              <SelectTrigger
                className="
                  border-gray-300
                  bg-white
                  text-gray-900
                  dark:border-dark-500
                  dark:bg-dark-400
                  dark:text-white
                "
              >
                <SelectValue placeholder={props.placeholder} />
              </SelectTrigger>
            </FormControl>

            <SelectContent
              className="
                border-gray-200
                bg-white
                text-gray-900
                dark:border-dark-500
                dark:bg-dark-400
                dark:text-white
              "
            >
              {props.children}
            </SelectContent>
          </Select>
        </FormControl>
      );
    case FormFieldType.CHECKBOX:
        return (
            <FormControl>
                <div className="flex items-center gap-4">
                    <Checkbox
                    id={props.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    />
                    <label
                        htmlFor={props.name}
                        className="text-sm font-medium text-gray-700 dark:text-gray-200"
                        >
                        {props.label}
                        </label>
                    </div>
            </FormControl>
        )
    default:
        break;
 }
};

const CustomFormField = (props: CustomProps) => {
    const { control, fieldType, name, label } = props;
  return (
    <FormField
          control={control}
          name={name}
          render={({ field }) => (
            <FormItem className="flex-1">
                {fieldType !== FormFieldType.CHECKBOX && label && (
                    <FormLabel className="text-gray-700 dark:text-gray-200">
                        {label}</FormLabel>
                ) }
              
                <RenderField field={field} props={props} />

                <FormMessage className="text-red-500 dark:text-red-400" />

            </FormItem>
          )}
        />
  )
}

export default CustomFormField
