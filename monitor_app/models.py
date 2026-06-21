# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models


class DensidadZona(models.Model):
    zona = models.ForeignKey('Zona', models.DO_NOTHING)
    cantidad_patinetes = models.IntegerField()
    registrado_en = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'densidad_zona'


class Deteccion(models.Model):
    zona = models.ForeignKey('Zona', models.DO_NOTHING)
    latitud = models.DecimalField(max_digits=10, decimal_places=7)
    longitud = models.DecimalField(max_digits=10, decimal_places=7)
    velocidad_kmh = models.DecimalField(max_digits=6, decimal_places=2)
    tipo_patinete = models.CharField(max_length=50)
    detectado_en = models.DateTimeField()
    fuente = models.CharField(max_length=50)

    class Meta:
        managed = False
        db_table = 'deteccion'


class EventoAlerta(models.Model):
    deteccion = models.ForeignKey(Deteccion, models.DO_NOTHING, blank=True, null=True)
    usuario = models.ForeignKey('MunicipalidadUser', models.DO_NOTHING, blank=True, null=True)
    tipo = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)
    estado = models.CharField(max_length=50)
    creado_en = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'evento_alerta'


class MunicipalidadUser(models.Model):
    nombre = models.CharField(max_length=150)
    mail = models.CharField(unique=True, max_length=255)
    password = models.TextField()
    rol = models.CharField(max_length=50)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'municipalidad_user'


class Zona(models.Model):
    nombre = models.CharField(max_length=150)
    comuna = models.CharField(max_length=150)
    lat_centro = models.DecimalField(max_digits=10, decimal_places=7)
    lng_centro = models.DecimalField(max_digits=10, decimal_places=7)
    descripcion = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'zona'
