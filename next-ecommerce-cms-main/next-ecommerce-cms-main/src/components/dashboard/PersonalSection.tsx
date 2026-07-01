import React from "react";
import { Gender } from "@/enum/gender";
import { Language } from "@/enum/language";
import { SectionDivider } from "../ui/layout/SectionDivider";
import Button from "../ui/button/Button";
import FormField from "../ui/forms/FormField";
import FormSelect from "../ui/forms/FormSelect";

type PersonalSectionProps = {
    userEmail?: string;
    formData: {
        name: string;
        phone: string;
        address: string;
        birthDate: string;
        gender: Gender;
        languagePreference: Language;
    };
    handleChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    handleSubmit: (event: React.FormEvent) => void;
    isPendingUpdateUser?: boolean;
    isFormChanged?: boolean;
};

export default function PersonalSection({
    userEmail,
    formData,
    handleChange,
    handleSubmit,
    isPendingUpdateUser = false,
    isFormChanged = false,
}: PersonalSectionProps) {
    // FormField mengirim event tanpa "name"; bungkus agar handleChange (yang
    // membaca e.target.name) tetap bekerja.
    const setField =
        (name: string) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            handleChange({
                target: { name, value: e.target.value },
            } as React.ChangeEvent<HTMLInputElement>);

    return (
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-6 sm:px-6">
                <div>
                    <SectionDivider label="General Settings" />
                    <div className="mt-6">
                        <FormSelect
                            label="Language Preference"
                            id="languagePreference"
                            value={formData.languagePreference}
                            onChange={handleChange}
                            options={[
                                { value: Language.ID, label: "Bahasa Indonesia" },
                                { value: Language.EN, label: "English" },
                                { value: Language.JV, label: "Basa Jawa" },
                            ]}
                        />
                    </div>
                </div>

                <div>
                    <SectionDivider label="Personal Details" />
                    <div className="mt-6 space-y-5">
                        <FormField
                            label="Full Name"
                            id="name"
                            value={formData.name}
                            onChange={setField("name")}
                            placeholder="Enter your name"
                        />

                        <FormField
                            label="Email"
                            id="email"
                            value={userEmail || ""}
                            onChange={() => {}}
                            disabled
                        />

                        <FormField
                            label="Phone Number"
                            id="phone"
                            value={formData.phone}
                            onChange={(e) =>
                                handleChange({
                                    target: {
                                        name: "phone",
                                        value: e.target.value.replace(/\D/g, ""),
                                    },
                                } as React.ChangeEvent<HTMLInputElement>)
                            }
                            placeholder="6281234567890"
                        />

                        <FormField
                            label="Address"
                            id="address"
                            value={formData.address}
                            onChange={setField("address")}
                            placeholder="Enter your address"
                        />

                        {/* Birth Date — input native date, distyle agar serasi */}
                        <div>
                            <label
                                htmlFor="birthDate"
                                className="mb-1 block text-sm font-medium text-gray-700"
                            >
                                Birth Date
                            </label>
                            <input
                                type="date"
                                id="birthDate"
                                name="birthDate"
                                value={formData.birthDate}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15"
                            />
                        </div>

                        <FormSelect
                            label="Gender"
                            id="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            options={[
                                { value: Gender.MALE, label: "Male" },
                                { value: Gender.FEMALE, label: "Female" },
                                { value: Gender.OTHER, label: "Other" },
                            ]}
                        />
                    </div>
                </div>
            </div>

            <div className="shrink-0 border-t border-gray-100 bg-white px-4 py-4">
                <Button
                    onClick={handleSubmit}
                    loading={isPendingUpdateUser}
                    disabled={!isFormChanged || isPendingUpdateUser}
                    variant="primary"
                    className="w-full"
                >
                    {isPendingUpdateUser ? "Saving..." : "Save Changes"}
                </Button>
            </div>
        </form>
    );
}
