import { UserResponse } from "@/types/user/userResponse";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchUser } from "../hook/user/useUser";
import { CreateUpdateUserInput } from "@/types/user/createUpdateUserInput";
import { updateUser } from "../hook/user/useUpdateUser";
import { updateUserAvatar } from "../hook/user/userUpdateUserAvatar";

export const useUser = () => {
    return useQuery<UserResponse, Error>({
        queryKey: ['user'],
        queryFn: () => fetchUser(),
    });
};

export const useUpdateUser = () => {
    return useMutation({
        mutationFn: (user: CreateUpdateUserInput) => updateUser(user),
    });
};

export const useUpdateUserAvatar = () => {
    return useMutation({
        mutationFn: updateUserAvatar,
    });
};