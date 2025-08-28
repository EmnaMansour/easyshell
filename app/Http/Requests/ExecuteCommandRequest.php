<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ExecuteCommandRequest extends FormRequest
{
    public function authorize()
    {
        return auth()->check();
    }

    public function rules()
    {
        return [
            'command' => 'required|string|max:1000',
        ];
    }

    public function messages()
    {
        return [
            'command.required' => 'La commande est obligatoire',
            'command.max' => 'La commande ne peut pas dépasser 1000 caractères'
        ];
    }
}
