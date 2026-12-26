package com.carewell.hms.model;

public class Patient {
    private String id;
    private String name;
    private int age;
    private String gender;
    private String phone;
    private String blood;
    private String notes;

    public Patient() {}

    public Patient(String id, String name, int age, String gender, String phone, String blood, String notes) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.gender = gender;
        this.phone = phone;
        this.blood = blood;
        this.notes = notes;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getBlood() { return blood; }
    public void setBlood(String blood) { this.blood = blood; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}