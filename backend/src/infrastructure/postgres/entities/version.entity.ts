import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Platform } from '../../../shared/enums';

@Entity('versions')
export class VersionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  version: string;

  @Column({
    type: 'enum',
    enum: Platform,
  })
  platform: Platform;

  @Column({ type: 'varchar', length: 255 })
  minioFilePath: string;

  @Column({ type: 'varchar', length: 64 })
  checksum: string;

  @Column({ type: 'boolean', default: false })
  isMandatory: boolean;

  @Column({ type: 'text', nullable: true })
  releaseNotes: string;

  @Column({ type: 'bigint' })
  fileSize: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

